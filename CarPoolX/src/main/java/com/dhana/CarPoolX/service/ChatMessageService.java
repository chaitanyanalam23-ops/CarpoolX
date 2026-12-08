package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.SendMessageDTO;
import com.dhana.CarPoolX.dto.MessageResponseDTO;
import com.dhana.CarPoolX.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ChatMessageService {

    MessageResponseDTO sendMessage(SendMessageDTO dto);

    Page<MessageResponseDTO> getChatHistory(
            Long chatRoomId,
            Long userId,
            Pageable pageable
    );

    List<ChatMessage> getRecentMessagesForAI(
            Long chatRoomId,
            int limit
    );
}

