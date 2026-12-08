package com.dhana.CarPoolX.ai.client;

import org.springframework.stereotype.Component;

@Component
public class StaticAIClient implements AIClient {

    @Override
    public String generate(String prompt) {
        return "STATIC_AI_RESPONSE";
    }
}
