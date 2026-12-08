package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.*;
import com.dhana.CarPoolX.enums.ChatType;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatRoomServiceImpl implements ChatRoomService {

    private final UserRepository userRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final RideRepository rideRepository;
    private final RideRequestRepository rideRequestRepository;
    private final ChatAuthorizationService chatAuthorizationService;
    private final ChatParticipantRepository chatParticipantRepository;

    @Override
    public ChatRoom getOrCreateGroupChat(Long rideId, Long userId) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

        ChatRoom room = chatRoomRepository
                .findByRideIdAndType(rideId, ChatType.GROUP)
                .orElseGet(() -> {
                    ChatRoom cr = new ChatRoom();
                    cr.setRide(ride);
                    cr.setType(ChatType.GROUP);
                    cr.setActive(true);

                    ChatRoom saved = chatRoomRepository.save(cr);

                    // ⭐ ENFORCEMENT
                    addGroupParticipants(saved, ride);

                    return saved;
                });

        chatAuthorizationService.validateChatAccess(userId, room);
        return room;
    }


    @Override
    public ChatRoom getOrCreatePrivateChat(
            Long rideId,
            Long requesterId,
            Long targetUserId
    ) {

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

        ChatRoom room = chatRoomRepository
                .findPrivateRoom(rideId, requesterId, targetUserId)
                .orElseGet(() -> {

                    ChatRoom cr = new ChatRoom();
                    cr.setRide(ride);
                    cr.setType(ChatType.PRIVATE);
                    cr.setUserAId(requesterId);
                    cr.setUserBId(targetUserId);
                    cr.setActive(true);

                    ChatRoom saved = chatRoomRepository.save(cr);

                    User requester = userRepository.findById(requesterId)
                            .orElseThrow(() -> new ResourceNotFoundException("Requester not found"));

                    User target = userRepository.findById(targetUserId)
                            .orElseThrow(() -> new ResourceNotFoundException("Target user not found"));
                    // ⭐ ENFORCEMENT
                    addParticipant(saved, requester);
                    addParticipant(saved, target);

                    return saved;
                });

        chatAuthorizationService.validateChatAccess(requesterId, room);
        return room;
    }


    @Override
    public List<ChatRoom> getUserChatRooms(Long userId) {
        return chatRoomRepository.findAllByUserId(userId);
    }

    private void addGroupParticipants(ChatRoom room, Ride ride) {

        // Driver
        addParticipant(room, ride.getDriver());

        // Accepted passengers (SAFE & CLEAN)
        List<User> passengers =
                rideRequestRepository.findAcceptedPassengers(ride.getId());

        passengers.forEach(user -> addParticipant(room, user));
    }


    private void addParticipant(ChatRoom room, User user) {

        boolean exists =
                chatParticipantRepository
                        .existsByChatRoomIdAndUserIdAndActiveTrue(
                                room.getId(),
                                user.getId()
                        );

        if (exists) return;

        ChatParticipant cp = ChatParticipant.builder()
                .chatRoom(room)
                .user(user)
                .active(true)
                .joinedAt(LocalDateTime.now())
                .build();

        chatParticipantRepository.save(cp);
    }

    @Override
    public List<ChatRoom> getChatRoomsForUser(Long userId) {
        return chatRoomRepository.findAllByUserId(userId);
    }
}
