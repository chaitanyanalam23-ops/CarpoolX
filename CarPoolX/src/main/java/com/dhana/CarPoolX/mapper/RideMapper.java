package com.dhana.CarPoolX.mapper;

import com.dhana.CarPoolX.dto.RideResponseDTO;
import com.dhana.CarPoolX.entity.Ride;

public class RideMapper {

    public static RideResponseDTO toDTO(Ride ride) {
        return RideResponseDTO.builder()
                .rideId(ride.getId())
                .driverEmail(ride.getDriver().getEmail())
                .source(ride.getSource())
                .destination(ride.getDestination())
                .seatsAvailable(ride.getAvailableSeats())
                .fare(ride.getFare())
                .status(ride.getStatus())
                .rideStartTime(ride.getRideStartTime())
                .build();
    }
}
