package com.dhana.CarPoolX.mapper;

import com.dhana.CarPoolX.dto.MessageResponseDTO;
import com.dhana.CarPoolX.entity.ChatMessage;

public class MessageMapper {
    public static MessageResponseDTO mapToResponse(ChatMessage msg) {

        MessageResponseDTO dto = MessageResponseDTO.builder()
                .id(msg.getId())
                .message(msg.getMessage())
                .systemMessage(msg.isSystemMessage())
                .aiGenerated(msg.isAiGenerated())
                .sentAt(msg.getSentAt())
                .build();
        // 🔥 HANDLE SYSTEM MESSAGE
        if (msg.isSystemMessage()) {
            dto.setSenderId(null);
            dto.setSenderName("SYSTEM");
        } else {
            dto.setSenderId(msg.getSender().getId());
            dto.setSenderName(
                    msg.getSender().getFirstName()
            );
        }

        return dto;
    }
}

