package com.dhana.CarPoolX.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;


@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private ChatRoom chatRoom;

    // ✅ Nullable for SYSTEM messages
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id",nullable = true)
    private User sender;

    @Column(nullable = false, length = 2000)
    private String message;

    private boolean aiGenerated = false;

    // ✅ True for backend-emitted messages
    private boolean systemMessage = false;

    private LocalDateTime sentAt = LocalDateTime.now();
}


