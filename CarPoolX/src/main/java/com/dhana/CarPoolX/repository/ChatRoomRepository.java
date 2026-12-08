package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.ChatMessage;
import com.dhana.CarPoolX.entity.ChatRoom;
import com.dhana.CarPoolX.enums.ChatType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {

    Optional<ChatRoom> findByRideIdAndType(Long rideId, ChatType type);

    @Query("""
                SELECT cr FROM ChatRoom cr
                WHERE cr.ride.id = :rideId
                  AND cr.type = 'PRIVATE'
                  AND (
                      (cr.userAId = :u1 AND cr.userBId = :u2)
                      OR
                      (cr.userAId = :u2 AND cr.userBId = :u1)
                  )
            """)
    Optional<ChatRoom> findPrivateRoom(Long rideId, Long u1, Long u2);

//    @Query("""
//        SELECT cr FROM ChatRoom cr
//        WHERE
//            (cr.type = 'PRIVATE' AND (cr.userAId = :userId OR cr.userBId = :userId))
//            OR
//            (cr.type = 'GROUP' AND (
//                cr.ride.driver.id = :userId
//                OR EXISTS (
//                    SELECT 1 FROM RideRequest rr
//                    WHERE rr.ride.id = cr.ride.id
//                      AND rr.passenger.id = :userId
//                      AND rr.status = 'ACCEPTED'
//                )
//            ))
//    """)
//    List<ChatRoom> findAllByUserId(Long userId);

    @Query("""
                SELECT cr FROM ChatRoom cr
                WHERE cr.ride.id = :rideId
            """)
    List<ChatRoom> findAllByRideId(Long rideId);

    @Modifying
    @Query("""
        update ChatRoom cr
        set cr.active = false
        where cr.ride.id = :rideId
    """)
    void deactivateAllByRideId(Long rideId);


//    @Query("""
//        SELECT cr
//        FROM ChatRoom cr
//        JOIN cr.ride r
//        WHERE
//            r.driver.id = :userId
//            OR cr.userAId = :userId
//            OR cr.userBId = :userId
//    """)
//    List<ChatRoom> findAllByUserId(Long userId);

    @Query("""
    SELECT DISTINCT cp.chatRoom
    FROM ChatParticipant cp
    WHERE cp.user.id = :userId
      AND cp.active = true
    """)
    List<ChatRoom> findAllByUserId(Long userId);

}





