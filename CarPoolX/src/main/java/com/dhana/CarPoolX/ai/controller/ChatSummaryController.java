package com.dhana.CarPoolX.ai.controller;

import com.dhana.CarPoolX.ai.service.ChatSummaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat/ai")
@RequiredArgsConstructor
public class ChatSummaryController {

    private final ChatSummaryService chatSummaryService;

    @GetMapping("/{chatRoomId}/summary")
    public String getChatSummary(
            @PathVariable Long chatRoomId
    ) {
        return chatSummaryService.summarizeChat(chatRoomId);
    }
}
