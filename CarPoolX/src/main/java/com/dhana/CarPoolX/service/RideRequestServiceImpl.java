package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.*;
import com.dhana.CarPoolX.enums.ChatType;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import com.dhana.CarPoolX.enums.RideStatus;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RideRequestServiceImpl implements RideRequestService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final RideRequestRepository rideRequestRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private final ChatRoomRepository chatRoomRepository;

    @Transactional
    @Override
    public RideRequest requestRide(Long rideId, Long passengerId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getDriver().getId().equals(passengerId)) {
            throw new BusinessException("Driver cannot request their own ride");
        }

        if (ride.getStatus() != RideStatus.OPEN) {
            throw new RuntimeException("Ride is not available");
        }

        boolean hasAcceptedRide =
                rideRequestRepository.existsByPassengerIdAndStatus(
                        passengerId,
                        RideRequestStatus.ACCEPTED
                );

        if (hasAcceptedRide) {
            throw new RuntimeException("You already have an accepted ride");
        }


        User passenger = userRepository.findById(passengerId)
                .orElseThrow(() -> new RuntimeException("Passenger not found"));

        RideRequest rideRequest = new RideRequest();
        rideRequest.setRide(ride);
        rideRequest.setPassenger(passenger);
        rideRequest.setStatus(RideRequestStatus.PENDING); // ✅ Correct enum

        return rideRequestRepository.save(rideRequest);
    }

    @Transactional
    @Override
    public RideRequest acceptRideRequest(Long requestId, Long driverId) {

        RideRequest request = rideRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride request not found"));

        Ride ride = request.getRide();

        // 0️⃣ Driver cannot accept request to his own ride as a passenger
        if (request.getPassenger().getId().equals(driverId)) {
            throw new BusinessException("Driver cannot accept request for his own ride");
        }

        // 1️⃣ Only driver can accept
        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BusinessException("Only the driver can accept this ride request");
        }

        // 2️⃣ Prevent double acceptance
        if (request.getStatus() == RideRequestStatus.ACCEPTED) {
            throw new BusinessException("Ride request already accepted");
        }

        // 3️⃣ Check available seats
        if (ride.getAvailableSeats() == null || ride.getAvailableSeats() <= 0) {
            throw new BusinessException("No seats available");
        }

        // 4️⃣ Accept selected request
        request.setStatus(RideRequestStatus.ACCEPTED);

        // 5️⃣ Reduce available seats
        ride.setAvailableSeats(ride.getAvailableSeats() - 1);

        // 6️⃣ Mark ride FULL if no seats left
        if (ride.getAvailableSeats() == 0) {
            ride.setStatus(RideStatus.FULL);
        }

        // 7️⃣ Cancel all other requests by the same passenger
        rideRequestRepository.findByPassengerId(request.getPassenger().getId())
                .stream()
                .filter(rr -> !rr.getId().equals(requestId))
                .filter(rr -> rr.getStatus() == RideRequestStatus.PENDING)
                .forEach(rr -> rr.setStatus(RideRequestStatus.CANCELLED));

        // 8️⃣ Persist changes
        rideRepository.save(ride);
        RideRequest savedRequest = rideRequestRepository.save(request);

        // ✅ Add passenger to group chat automatically
        addAcceptedPassengerToGroupChat(ride, request.getPassenger());
        return savedRequest;
    }

    private void addAcceptedPassengerToGroupChat(Ride ride, User passenger) {
        ChatRoom room = chatRoomRepository.findByRideIdAndType(ride.getId(), ChatType.GROUP)
                .orElseThrow(() -> new RuntimeException("Group chat not found for this ride"));

        boolean exists = chatParticipantRepository.existsByChatRoomIdAndUserIdAndActiveTrue(
                room.getId(), passenger.getId()
        );

        if (!exists) {
            ChatParticipant participant = ChatParticipant.builder()
                    .chatRoom(room)
                    .user(passenger)
                    .active(true)
                    .joinedAt(LocalDateTime.now())
                    .build();

            chatParticipantRepository.save(participant);
        }
    }


    @Transactional
    @Override
    public void cancelRideRequest(Long rideId, Long userId) { // rideId is passed from frontend

        // Find the specific request for this ride and this passenger
        RideRequest request = rideRequestRepository.findByRideIdAndPassengerId(rideId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("No request found for this ride and user"));

        // Check if already cancelled
        if (request.getStatus() == RideRequestStatus.CANCELLED) {
            throw new BusinessException("Request already cancelled");
        }

        Ride ride = request.getRide();

        // 🔥 RESTORE SEAT IF IT WAS ACCEPTED
        if (request.getStatus() == RideRequestStatus.ACCEPTED) {
            ride.setAvailableSeats(ride.getAvailableSeats() + 1);
            rideRepository.save(ride);
        }

        request.setStatus(RideRequestStatus.CANCELLED);
        rideRequestRepository.save(request);

        // 🔥 REMOVE FROM CHAT
        chatParticipantRepository.deactivateUserFromRideChats(
                ride.getId(),
                userId
        );
    }
    // Inside RideRequestServiceImpl.java

    @Transactional
    @Override
    public void rejectRideRequest(Long requestId, Long driverId) {
        RideRequest request = rideRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride request not found"));

        Ride ride = request.getRide();

        // 1️⃣ Security: Check if the user attempting to reject is the actual driver
        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BusinessException("Only the driver of this ride can reject requests");
        }

        // 2️⃣ Logic: Can only reject PENDING requests
        if (request.getStatus() != RideRequestStatus.PENDING) {
            throw new BusinessException("Only pending requests can be rejected. Current status: " + request.getStatus());
        }

        // 3️⃣ Action: Set status to REJECTED
        request.setStatus(RideRequestStatus.REJECTED);

        // 4️⃣ Persist
        rideRequestRepository.save(request);
    }

    @Override
    public List<RideRequest> getRequestsForRide(Long rideId) {
        return rideRequestRepository.findByRideId(rideId);
    }

    @Override
    public List<RideRequest> getRequestsByPassenger(Long passengerId) {
        return rideRequestRepository.findByPassengerId(passengerId);
    }

    @Override
    public boolean existsByRideIdAndPassengerId(Long rideId, Long passengerId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getDriver().getId().equals(passengerId)) {
            throw new BusinessException("Driver cannot request their own ride");
        }

        if (ride.getStatus() != RideStatus.OPEN) {
            throw new RuntimeException("Ride is not available");
        }

        User passenger = userRepository.findById(passengerId)
                .orElseThrow(() -> new RuntimeException("Passenger not found"));
        return rideRequestRepository.existsByRideIdAndPassengerId(rideId, passengerId);
    }

}
