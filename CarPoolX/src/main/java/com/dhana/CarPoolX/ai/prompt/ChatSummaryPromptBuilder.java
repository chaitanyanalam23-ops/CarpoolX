package com.dhana.CarPoolX.ai.prompt;

import com.dhana.CarPoolX.entity.ChatMessage;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ChatSummaryPromptBuilder {

    public String build(List<ChatMessage> messages) {

        String chatText = messages.stream()
                .filter(m -> !m.isSystemMessage())
                .map(m ->
                        m.getSender().getFirstName()
                                + ": "
                                + m.getMessage()
                )
                .collect(Collectors.joining("\n"));

        return """
        You are summarizing a corporate carpool chat.

        Rules:
        - Keep it professional
        - No personal data
        - 2–3 sentences max
        - Neutral tone
        - No emojis
        - Do NOT mention names
        - Focus on coordination and work-related discussion

        Chat:
        %s
        """.formatted(chatText);
    }
}
