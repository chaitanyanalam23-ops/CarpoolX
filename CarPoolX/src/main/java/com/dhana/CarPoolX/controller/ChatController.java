package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.ai.service.ChatAIService;
import com.dhana.CarPoolX.ai.service.ChatAIServiceImpl;
import com.dhana.CarPoolX.ai.service.ConversationStarterService;
import com.dhana.CarPoolX.dto.MessageResponseDTO;
import com.dhana.CarPoolX.dto.SendMessageDTO;
import com.dhana.CarPoolX.service.ChatMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageService chatMessageService;
    private final ChatAIService chatAIService;

    @PostMapping("/send")
    public MessageResponseDTO sendMessage(@RequestBody SendMessageDTO dto) {
        return chatMessageService.sendMessage(dto);
    }

    @GetMapping("/{chatRoomId}/messages")
    public Page<MessageResponseDTO> getMessages(
            @PathVariable Long chatRoomId,
            @RequestParam Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return chatMessageService.getChatHistory(
                chatRoomId,
                userId,
                PageRequest.of(page, size)
        );
    }

    @GetMapping("/{chatRoomId}/conversation-starters")
    public List<String> getConversationStarters(
            @PathVariable Long chatRoomId,
            @RequestParam Long userId
    ) {
        return chatAIService.getConversationStarters(chatRoomId, userId);
    }
}
