package com.dhana.CarPoolX.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateRideDTO {

    @NotNull(message = "Driver ID is required")
    private Long driverId;

    @NotBlank(message = "Source cannot be blank")
    private String source;

    @NotBlank(message = "Destination cannot be blank")
    private String destination;

    @NotNull(message = "Fare is required")
    @Positive(message = "Fare must be greater than 0")
    private Double fare;

    @NotNull(message = "Ride start time is required")
    private LocalDateTime rideStartTime;


    @NotNull(message = "Available seats required")
    @Positive(message = "Available seats must be greater than 0")
    private Integer availableSeats;
}
