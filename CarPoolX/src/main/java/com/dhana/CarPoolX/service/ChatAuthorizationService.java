package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.ChatRoom;

public interface ChatAuthorizationService {

    void validateChatAccess(Long userId, ChatRoom chatRoom);

    void validateSendPermission(Long userId, ChatRoom chatRoom);
}

