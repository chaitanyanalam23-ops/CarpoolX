package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.entity.User;

import java.util.List;

public interface AIConversationService {
    List<String> generateStarters(User a, User b);
}
