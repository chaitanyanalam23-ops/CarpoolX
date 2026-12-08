package com.dhana.CarPoolX.ai.service;

import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.entity.User;
import java.util.List;

public interface ChatAIService {
    List<String> getConversationStarters(Long chatRoomId, Long userId);
}
