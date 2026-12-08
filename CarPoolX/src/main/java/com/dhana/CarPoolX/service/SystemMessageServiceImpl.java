package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.ChatMessage;
import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.repository.ChatMessageRepository;
import com.dhana.CarPoolX.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SystemMessageServiceImpl implements SystemMessageService {

    private final ChatMessageRepository chatMessageRepository;
//    private final SimpMessagingTemplate messagingTemplate;
    private final ChatRoomRepository chatRoomRepository;

    @Override
    @Transactional
    public void postSystemMessage(Long chatRoomId, String message) {

        ChatRoom room = chatRoomRepository.findById(chatRoomId)
                .orElseThrow();

        ChatMessage systemMsg = new ChatMessage();
        systemMsg.setChatRoom(room);
        systemMsg.setSender(null);                 // ✅ FIX
        systemMsg.setMessage(message);
        systemMsg.setSystemMessage(true);
        systemMsg.setAiGenerated(true);
        systemMsg.setSentAt(LocalDateTime.now());

        chatMessageRepository.save(systemMsg);
    }

//    @Override
//    @Transactional
//    public void emit(ChatRoom chatRoom, String message) {
//
//        ChatMessage systemMessage = new ChatMessage();
//        systemMessage.setChatRoom(chatRoom);
//        systemMessage.setSender(null);             // ✅ FIX
//        systemMessage.setMessage(message);
//        systemMessage.setSystemMessage(true);
//        systemMessage.setAiGenerated(false);
//        systemMessage.setSentAt(LocalDateTime.now());
//
//        ChatMessage saved = chatMessageRepository.save(systemMessage);
//
//        messagingTemplate.convertAndSend(
//                "/topic/chat/" + chatRoom.getId(),
//                saved
//        );
//    }
}
