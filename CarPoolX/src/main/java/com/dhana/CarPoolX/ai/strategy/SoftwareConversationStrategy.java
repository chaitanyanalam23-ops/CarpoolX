package com.dhana.CarPoolX.ai.strategy;

import com.dhana.CarPoolX.ai.model.ConversationContext;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class SoftwareConversationStrategy
        implements DomainConversationStrategy {

    @Override
    public boolean supports(ConversationContext context) {
        return context.getRequesterDomain() == PrimaryDomain.SOFTWARE
                || context.getOtherDomain() == PrimaryDomain.SOFTWARE;
    }

    @Override
    public List<String> generate(ConversationContext ctx) {

        return List.of(
                "Are you currently working on any interesting tech projects?",
                "Which tech stack do you mostly work with these days?",
                "How do you usually keep yourself updated with new technologies?",
                "Have you worked with " + safe(ctx.getOtherSubDomain()) + " before?"
        );
    }

    private String safe(String value) {
        return value == null || value.isBlank() ? "your domain" : value;
    }
}
