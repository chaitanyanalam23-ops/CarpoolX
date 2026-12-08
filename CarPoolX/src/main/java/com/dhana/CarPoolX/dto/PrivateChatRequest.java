package com.dhana.CarPoolX.dto;

import lombok.Data;

@Data
public class PrivateChatRequest {
    private Long rideId;
    private Long requesterId;
    private Long targetUserId;
}
