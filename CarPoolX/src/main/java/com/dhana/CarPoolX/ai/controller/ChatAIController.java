package com.dhana.CarPoolX.ai.controller;

import com.dhana.CarPoolX.ai.service.ChatAIService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat/ai")
@RequiredArgsConstructor
public class ChatAIController {

    private final ChatAIService chatAIService;

    @GetMapping("/{chatRoomId}/starters")
    public List<String> getStarters(
            @PathVariable Long chatRoomId,
            @RequestParam Long userId   // ✅ TEMPORARY
    ){
        return chatAIService.getConversationStarters(
                chatRoomId,
                userId
        );
    }
}
