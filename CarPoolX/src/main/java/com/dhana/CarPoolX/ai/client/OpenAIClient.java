package com.dhana.CarPoolX.ai.client;

import org.springframework.stereotype.Component;

@Component
public class OpenAIClient implements AIClient {
    public String generate(String prompt) {
        // OpenAI call
        return "OpenAI response for prompt: " + prompt;
    }
}

