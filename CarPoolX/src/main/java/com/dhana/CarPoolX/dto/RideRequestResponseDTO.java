package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.RideRequestStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RideRequestResponseDTO {

    private Long requestId;
    private Long rideId;
    private Long passengerId;
    private Long driverId;
    private String passengerEmail;
    private RideRequestStatus status;
}

