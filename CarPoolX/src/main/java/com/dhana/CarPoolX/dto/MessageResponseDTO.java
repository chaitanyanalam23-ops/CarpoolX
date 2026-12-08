package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.MessageSenderType;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class MessageResponseDTO {

    private Long id;
    private String message;
    private Long senderId;
    private String senderName;
    private boolean systemMessage;
    private boolean aiGenerated;
    private LocalDateTime sentAt;
}

