package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.entity.User;
import java.util.List;

public interface ConversationStarterService {
    List<String> generateStarters(User userA, User userB);
}
