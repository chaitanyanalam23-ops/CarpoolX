package com.dhana.CarPoolX.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RideRequestCreateDTO {

    @NotNull(message = "Ride ID is required")
    private Long rideId;

    @NotNull(message = "Passenger ID is required")
    private Long passengerId;
}

