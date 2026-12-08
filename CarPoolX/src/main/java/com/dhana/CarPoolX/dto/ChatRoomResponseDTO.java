package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.ChatType;

import java.util.List;

public class ChatRoomResponseDTO {
    private Long chatRoomId;
    private ChatType chatType;
    private Long rideId;
    private List<Long> participantIds;
}

