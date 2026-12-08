package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.RideRequest;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface RideRequestRepository extends JpaRepository<RideRequest, Long> {

    List<RideRequest> findByRideId(Long rideId);

    List<RideRequest> findByPassengerId(Long passengerId);

    List<RideRequest> findByRideIdAndStatus(
            Long rideId,
            RideRequestStatus status
    );

    @Query("""
        SELECT rr.passenger
        FROM RideRequest rr
        WHERE rr.ride.id = :rideId
          AND rr.status = 'ACCEPTED'
    """)
    List<User> findAcceptedPassengers(Long rideId);


    Optional<RideRequest> findByRideIdAndPassengerId(Long rideId, Long passengerId);


    boolean existsByRideIdAndPassengerIdAndStatus(Long id, Long userId, RideRequestStatus rideRequestStatus);

    boolean existsByPassengerIdAndStatus(Long passengerId, RideRequestStatus status);


    boolean existsByRideIdAndPassengerId(Long rideId, Long passengerId);

    @Modifying
    @Query("""
        update RideRequest rr
        set rr.status = :status
        where rr.ride.id = :rideId
    """)
    void updateStatusByRideId(
            Long rideId,
            RideRequestStatus status
    );
}
