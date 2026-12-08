package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.ChatParticipant;
import com.dhana.CarPoolX.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ChatParticipantRepository
        extends JpaRepository<ChatParticipant, Long> {

    boolean existsByChatRoomIdAndUserIdAndActiveTrue(
            Long chatRoomId,
            Long userId
    );

    List<ChatParticipant> findByChatRoomIdAndActiveTrue(
            Long chatRoomId
    );

    @Modifying
    @Query("""
    update ChatParticipant cp
    set cp.active = false
    where cp.chatRoom.ride.id = :rideId
      and cp.user.id = :userId
""")
    void deactivateUserFromRideChats(Long rideId, Long userId);

    @Query("""
    select cp.user
    from ChatParticipant cp
    where cp.chatRoom.id = :chatRoomId
      and cp.active = true
""")
    List<User> findActiveUsersByChatRoom(Long chatRoomId);


}
