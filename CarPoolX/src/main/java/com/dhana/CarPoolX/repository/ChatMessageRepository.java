package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ChatMessageRepository
        extends JpaRepository<ChatMessage, Long> {

    // Normal pagination (UI + REST)
    Page<ChatMessage> findByChatRoomId(
            Long chatRoomId,
            Pageable pageable
    );

    // AI context window (last N messages)
    @Query("""
        SELECT cm FROM ChatMessage cm
        WHERE cm.chatRoom.id = :chatRoomId
        ORDER BY cm.sentAt DESC
    """)
    List<ChatMessage> findRecentMessages(
            Long chatRoomId,
            Pageable pageable
    );

    List<ChatMessage> findByChatRoomIdOrderBySentAtAsc(Long chatRoomId);
}
