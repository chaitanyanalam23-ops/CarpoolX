package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.ChatType;

public class CreateOrGetChatRoomDTO {
    private Long rideId;
    private Long requesterId;   // logged-in user
    private Long targetUserId;  // optional (for private chat)
    private ChatType chatType;  // GROUP or PRIVATE
}

