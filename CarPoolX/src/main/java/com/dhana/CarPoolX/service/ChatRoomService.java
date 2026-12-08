package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.ChatRoom;

import java.util.List;

public interface ChatRoomService {

    ChatRoom getOrCreateGroupChat(Long rideId, Long userId);

    ChatRoom getOrCreatePrivateChat(
            Long rideId,
            Long requesterId,
            Long targetUserId
    );

    List<ChatRoom> getUserChatRooms(Long userId);

    List<ChatRoom> getChatRoomsForUser(Long userId);
}

