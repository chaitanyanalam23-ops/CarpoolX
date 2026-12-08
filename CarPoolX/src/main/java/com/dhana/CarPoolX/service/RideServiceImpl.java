package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.ai.service.ChatSummaryService;
import com.dhana.CarPoolX.dto.CreateRideDTO;
import com.dhana.CarPoolX.dto.RideResponseDTO;
import com.dhana.CarPoolX.entity.*;
import com.dhana.CarPoolX.enums.ChatType;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import com.dhana.CarPoolX.enums.RideStatus;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.mapper.RideMapper;
import com.dhana.CarPoolX.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RideServiceImpl implements RideService {

    private final RideRepository rideRepository;
    private final RideRequestRepository rideRequestRepository;
    private final UserRepository userRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private final ChatSummaryService chatSummaryService;
    private final SystemMessageService systemMessageService;

    @Transactional
    @Override
    public RideResponseDTO createRide(CreateRideDTO request) {

        // 1️⃣ Fetch driver
        User driver = userRepository.findById(request.getDriverId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (rideRepository.existsByDriverIdAndStatusIn(
                request.getDriverId(),
                List.of(RideStatus.OPEN, RideStatus.IN_PROGRESS,RideStatus.FULL)
        )) {
            throw new RuntimeException("You already have an active ride");
        }

        if(request.getRideStartTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Ride time must be in the future");
        }



        // 2️⃣ Map DTO → Entity
        Ride ride = new Ride();
        ride.setDriver(driver);
        ride.setSource(request.getSource());
        ride.setDestination(request.getDestination());
        ride.setFare(request.getFare());
        ride.setAvailableSeats(
                request.getAvailableSeats() != null
                        ? request.getAvailableSeats()
                        : 1
        );
        ride.setStatus(RideStatus.OPEN);
        ride.setRideStartTime(request.getRideStartTime());
        // 3️⃣ Save
        Ride savedRide = rideRepository.save(ride);

        createGroupChatForRide(savedRide);

        // 4️⃣ Map Entity → Response DTO
//        return mapToResponse(savedRide);
        return RideMapper.toDTO(savedRide);
    }

    private void createGroupChatForRide(Ride ride) {
        ChatRoom room = new ChatRoom();
        room.setRide(ride);
        room.setType(ChatType.GROUP);
        room.setActive(true);
        ChatRoom saved = chatRoomRepository.save(room);

        // Add driver as participant
        addParticipantToChat(saved, ride.getDriver());
    }

    private void addParticipantToChat(ChatRoom room, User user) {
        boolean exists = chatParticipantRepository.existsByChatRoomIdAndUserIdAndActiveTrue(
                room.getId(), user.getId()
        );
        if (exists) return;

        ChatParticipant participant = ChatParticipant.builder()
                .chatRoom(room)
                .user(user)
                .active(true)
                .joinedAt(LocalDateTime.now())
                .build();

        chatParticipantRepository.save(participant);
    }


    @Override
    public List<RideResponseDTO> getAvailableRides() {

        List<Ride> rides = rideRepository.findByStatus(RideStatus.OPEN);

        return rides.stream()
                .map(RideMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    @Override
    public void startRide(Long rideId, Long driverId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BusinessException("Only driver can start the ride");
        }

        if (ride.getStatus() != RideStatus.OPEN && ride.getStatus() != RideStatus.FULL) {
            throw new BusinessException("Ride cannot be started in current state");
        }

        ride.setStatus(RideStatus.IN_PROGRESS);
        rideRepository.save(ride);
    }

    @Transactional
    @Override
    public void completeRide(Long rideId, Long driverId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BusinessException("Only driver can complete the ride");
        }

        if (ride.getStatus() != RideStatus.IN_PROGRESS) {
            throw new BusinessException("Ride is not in progress");
        }

        // 1️⃣ Complete ride
        ride.setStatus(RideStatus.COMPLETED);

        rideRepository.save(ride);
        rideRequestRepository.updateStatusByRideId(ride.getId(), RideRequestStatus.COMPLETED);
        // 2️⃣ Disable all chat rooms
        List<ChatRoom> rooms =
                chatRoomRepository.findAllByRideId(rideId);

        rooms.forEach(room -> {

            // 1️⃣ Mark chat inactive
            room.setActive(false);
            chatRoomRepository.save(room);   // 🔥 THIS WAS MISSING

            // 2️⃣ Generate summary
            String summary =
                    chatSummaryService.summarizeChat(room.getId());

            // 3️⃣ Store summary as system message
            systemMessageService.postSystemMessage(
                    room.getId(),
                    "Ride Summary: " + summary
            );
        });
    }

    @Transactional
    @Override
    public void cancelRide(Long rideId, Long driverId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

        if(ride.getStatus() == RideStatus.COMPLETED){
            throw new BusinessException("Completed ride cannot be cancelled");
        }
        if(ride.getStatus()== RideStatus.IN_PROGRESS){
            throw new BusinessException("In-progress ride cannot be cancelled");
        }

        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BusinessException("Only driver can cancel the ride");
        }

        if (ride.getStatus() == RideStatus.CANCELLED) {
            throw new BusinessException("Ride already cancelled");
        }

        // Cancel ride
        ride.setStatus(RideStatus.CANCELLED);
        rideRepository.save(ride);

        // Cancel all ride requests
        rideRequestRepository
                .updateStatusByRideId(
                        rideId,
                        RideRequestStatus.CANCELLED
                );

        // Close all chats for this ride
        chatRoomRepository.deactivateAllByRideId(rideId);
    }

    @Override
    public List<RideResponseDTO> getRidesByDriver(Long driverId) {

        List<Ride> rides = rideRepository.findByDriver_Id(driverId);

        return rides.stream()
                .map(RideMapper::toDTO)
                .collect(Collectors.toList());
    }



//    private RideResponseDTO mapToResponse(Ride ride) {
//        return RideResponseDTO.builder()
//                .rideId(ride.getId())
//                .driverEmail(ride.getDriver().getEmail())
//                .source(ride.getSource())
//                .destination(ride.getDestination())
//                .fare(ride.getFare())
//                .status(ride.getStatus())
//                .build();
//    }
}
