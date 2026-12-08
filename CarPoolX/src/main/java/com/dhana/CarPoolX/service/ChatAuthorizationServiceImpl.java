package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.entity.Ride;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import com.dhana.CarPoolX.enums.RideStatus;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.exception.UnauthorizedException;
import com.dhana.CarPoolX.repository.ChatParticipantRepository;
import com.dhana.CarPoolX.repository.RideRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ChatAuthorizationServiceImpl
        implements ChatAuthorizationService {

    private final ChatParticipantRepository chatParticipantRepository;

    @Override
    public void validateChatAccess(Long userId, ChatRoom chatRoom) {

        boolean isParticipant =
                chatParticipantRepository
                        .existsByChatRoomIdAndUserIdAndActiveTrue(
                                chatRoom.getId(),
                                userId
                        );

        if (!isParticipant) {
            throw new UnauthorizedException(
                    "User is not a participant of this chat room"
            );
        }

    }

    @Override
    public void validateSendPermission(Long userId, ChatRoom chatRoom) {

        // 1️⃣ Must be a participant
        validateChatAccess(userId, chatRoom);

        // 2️⃣ Room must be active
        if (!chatRoom.isActive()) {
            throw new BusinessException("Chat room is inactive");
        }

        RideStatus rideStatus = chatRoom.getRide().getStatus();

        // 3️⃣ Cancelled → fully disabled
        if (rideStatus == RideStatus.CANCELLED) {
            throw new BusinessException(
                    "Chat disabled for cancelled ride"
            );
        }

        // 4️⃣ Completed → READ ONLY
        if (rideStatus == RideStatus.COMPLETED) {
            throw new BusinessException(
                    "Ride completed. Chat is read-only."
            );
        }
    }

}
