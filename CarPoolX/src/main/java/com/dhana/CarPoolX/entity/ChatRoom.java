package com.dhana.CarPoolX.entity;

import com.dhana.CarPoolX.enums.ChatType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Entity
@Table(
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"ride_id", "type", "userAId", "userBId"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChatRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Ride ride;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ChatType type; // GROUP / PRIVATE

    // ONLY for PRIVATE chat
    private Long userAId;
    private Long userBId;

    private boolean active = true;
}
