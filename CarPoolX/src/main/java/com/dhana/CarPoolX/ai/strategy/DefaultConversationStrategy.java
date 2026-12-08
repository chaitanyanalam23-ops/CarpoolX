package com.dhana.CarPoolX.ai.strategy;

import com.dhana.CarPoolX.ai.model.ConversationContext;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DefaultConversationStrategy
        implements DomainConversationStrategy {

    @Override
    public boolean supports(ConversationContext context) {
        return true;
    }

    @Override
    public List<String> generate(ConversationContext context) {
        return List.of(
                "What kind of work do you usually handle in your role?",
                "How long have you been working in your current domain?",
                "Do you usually commute often for work?"
        );
    }
}
