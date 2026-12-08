package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.ChatRoom;

public interface SystemMessageService {

//    void emit(ChatRoom chatRoom, String message);
    void postSystemMessage(Long chatRoomId, String message);

}
