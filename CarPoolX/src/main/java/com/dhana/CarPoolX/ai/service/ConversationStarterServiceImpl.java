package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.ai.llm.LLMClient;
import com.dhana.CarPoolX.ai.prompt.ConversationPromptBuilder;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConversationStarterServiceImpl
        implements ConversationStarterService {

    private static final int MAX_STARTERS = 5;
    private final LLMClient llmClient;
    private final ConversationPromptBuilder promptBuilder;

    @Override
    public List<String> generateStarters(User a, User b) {

        String prompt = promptBuilder.build(a, b);

        String response = llmClient.generateText(prompt);

        return Arrays.stream(response.split("\n"))
                .filter(line -> !line.isBlank())
                .limit(5)
                .toList();
    }

    // ---------------- HELPERS ----------------

    private List<String> domainSpecificStarters(
            PrimaryDomain domain,
            User a,
            User b
    ) {
        List<String> list = new ArrayList<>();

        switch (domain) {

            case SOFTWARE -> {
                list.add("What kind of projects are you currently working on?");
                addSubDomainQuestion(a, b, list,
                        "How did you get into %s?");
            }

            case PRODUCT -> {
                list.add("What type of product problems do you enjoy solving?");
            }

            case FINANCE -> {
                list.add("What area of finance do you mostly work in?");
            }

            case HR -> {
                list.add("What HR initiatives are you currently involved in?");
            }

            default -> {
                list.add("What does a typical day look like in your role?");
            }
        }
        return list;
    }

    private void addSubDomainQuestion(
            User a,
            User b,
            List<String> list,
            String template
    ) {
        String subDomain =
                a.getSubDomain() != null
                        ? a.getSubDomain()
                        : b.getSubDomain();

        if (subDomain != null && !subDomain.isBlank()) {
            list.add(String.format(template, subDomain));
        }
    }

    private List<String> crossDomainStarters(
            PrimaryDomain a,
            PrimaryDomain b
    ) {
        return List.of(
                "What kind of work keeps you most engaged these days?",
                "How did you get started in your field?"
        );
    }

    private List<String> universalStarters() {
        return List.of(
                "How is your commute usually?",
                "Do you mostly work from office or hybrid?",
                "Is this your usual route to work?"
        );
    }
}