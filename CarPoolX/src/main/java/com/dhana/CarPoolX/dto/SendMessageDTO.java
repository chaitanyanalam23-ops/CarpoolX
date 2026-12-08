package com.dhana.CarPoolX.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SendMessageDTO {
    private Long chatRoomId;
    private Long senderId;
    private String message;
}

