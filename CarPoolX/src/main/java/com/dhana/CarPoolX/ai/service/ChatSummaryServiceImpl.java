package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.ai.llm.LLMClient;
import com.dhana.CarPoolX.ai.prompt.ChatSummaryPromptBuilder;
import com.dhana.CarPoolX.entity.ChatMessage;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.repository.ChatMessageRepository;
import com.dhana.CarPoolX.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatSummaryServiceImpl implements ChatSummaryService {

    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatSummaryPromptBuilder promptBuilder;
    private final LLMClient llmClient;

    @Override
    public String summarizeChat(Long chatRoomId) {

        var room = chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new BusinessException("Chat room not found"));
        if (room.isActive()) {
            throw new BusinessException(
                    "Chat must be completed before summarization"
            );
        }

        List<ChatMessage> messages =
                chatMessageRepository.findByChatRoomIdOrderBySentAtAsc(
                        chatRoomId
                );

        if (messages.isEmpty()) {
            return "No conversation to summarize.";
        }

        String prompt = promptBuilder.build(messages);

        return llmClient.generateText(prompt);
    }
}
