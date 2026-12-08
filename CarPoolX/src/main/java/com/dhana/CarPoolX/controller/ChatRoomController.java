package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.dto.GroupChatRequest;
import com.dhana.CarPoolX.dto.PrivateChatRequest;
import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.service.ChatRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat-rooms")
@RequiredArgsConstructor
public class ChatRoomController {

    private final ChatRoomService chatRoomService;

    // GROUP CHAT (ride based)
    @PostMapping("/group")
    public ChatRoom getOrCreateGroupChat(@RequestBody GroupChatRequest request) {
        return chatRoomService.getOrCreateGroupChat(
                request.getRideId(),
                request.getUserId()
        );
    }


    // PRIVATE CHAT (1–1 inside ride)
    @PostMapping("/private")
    public ChatRoom getOrCreatePrivateChat(@RequestBody PrivateChatRequest request) {
        return chatRoomService.getOrCreatePrivateChat(
                request.getRideId(), request.getRequesterId(), request.getTargetUserId()
        );
    }

    @GetMapping("/user/{userId}")
    public List<ChatRoom> getUserChatRooms(@PathVariable Long userId) {
        return chatRoomService.getChatRoomsForUser(userId);
    }

}
