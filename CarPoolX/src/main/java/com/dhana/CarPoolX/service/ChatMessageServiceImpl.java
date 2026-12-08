package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.SendMessageDTO;
import com.dhana.CarPoolX.dto.MessageResponseDTO;
import com.dhana.CarPoolX.entity.ChatMessage;
import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.mapper.MessageMapper;
import com.dhana.CarPoolX.repository.ChatMessageRepository;
import com.dhana.CarPoolX.repository.ChatRoomRepository;
import com.dhana.CarPoolX.repository.UserRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private final EntityManager entityManager;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final ChatAuthorizationService chatAuthorizationService;

    @Override
    public MessageResponseDTO sendMessage(SendMessageDTO dto) {

        ChatRoom room = chatRoomRepository.findById(dto.getChatRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Chat room not found"));

        chatAuthorizationService.validateSendPermission(
                dto.getSenderId(), room
        );


        User senderRef = entityManager.getReference(User.class, dto.getSenderId());

        ChatMessage message = new ChatMessage();
        message.setChatRoom(room);
        message.setSender(senderRef);
        message.setMessage(dto.getMessage());
        message.setAiGenerated(false);
        message.setSentAt(LocalDateTime.now());

        ChatMessage saved = chatMessageRepository.save(message);

        return MessageMapper.mapToResponse(saved);
    }

    @Override
    public Page<MessageResponseDTO> getChatHistory(
            Long chatRoomId,
            Long userId,
            Pageable pageable
    ) {

        ChatRoom room = chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat room not found"));

        chatAuthorizationService.validateChatAccess(userId, room);

        return chatMessageRepository
                .findByChatRoomId(chatRoomId, pageable)
                .map(MessageMapper::mapToResponse);
    }

    @Override
    public List<ChatMessage> getRecentMessagesForAI(
            Long chatRoomId,
            int limit
    ) {
        return chatMessageRepository.findRecentMessages(
                chatRoomId,
                PageRequest.of(0, limit)
        );
    }

    public void sendSystemMessage(ChatRoom room, String message) {

        ChatMessage msg = new ChatMessage();
        msg.setChatRoom(room);
        msg.setMessage(message);
        msg.setSystemMessage(true);
        msg.setAiGenerated(false);
        msg.setSentAt(LocalDateTime.now());

        chatMessageRepository.save(msg);
    }


//    private MessageResponseDTO mapToResponse(ChatMessage msg) {
//        return MessageResponseDTO.builder()
//                .messageId(msg.getId())
//                .chatRoomId(msg.getChatRoom().getId())
//                .senderId(msg.getSender().getId())
//                .senderEmail(msg.getSender().getEmail())
//                .message(msg.getMessage())
//                .aiGenerated(msg.isAiGenerated())
//                .sentAt(msg.getSentAt())
//                .build();
//    }
}
