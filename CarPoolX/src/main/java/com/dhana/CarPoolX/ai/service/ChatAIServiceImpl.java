package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.repository.ChatParticipantRepository;
import com.dhana.CarPoolX.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatAIServiceImpl implements ChatAIService {

    private final ChatRoomRepository chatRoomRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private final ConversationStarterService starterService;

    @Override
    public List<String> getConversationStarters(
            Long chatRoomId,
            Long userId
    ) {

        ChatRoom room = chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat not found"));

        List<User> participants =
                chatParticipantRepository.findActiveUsersByChatRoom(chatRoomId);

        User requester = participants.stream()
                .filter(u -> u.getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new BusinessException("Not a participant"));

        User other = participants.stream()
                .filter(u -> !u.getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new BusinessException("No other participant"));

        return starterService.generateStarters(requester, other);
    }
}

