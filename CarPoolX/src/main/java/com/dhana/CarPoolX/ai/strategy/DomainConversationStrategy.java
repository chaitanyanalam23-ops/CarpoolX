package com.dhana.CarPoolX.ai.strategy;

import com.dhana.CarPoolX.ai.model.ConversationContext;
import java.util.List;

public interface DomainConversationStrategy {

    boolean supports(ConversationContext context);

    List<String> generate(ConversationContext context);
}
