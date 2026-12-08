package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.Ride;
import com.dhana.CarPoolX.enums.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RideRepository extends JpaRepository<Ride, Long> {

    List<Ride> findByStatus(RideStatus status);

    List<Ride> findByDriver_Id(Long driverId);

    boolean existsByDriverIdAndStatusIn(
            Long driverId,
            List<RideStatus> statuses
    );


}
