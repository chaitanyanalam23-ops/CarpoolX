package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.RideStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class RideResponseDTO {
    private Long rideId;
    private String driverEmail;
    private String source;
    private String destination;
    private Integer seatsAvailable;
    private Double fare;
    private RideStatus status;
    private LocalDateTime rideStartTime;
}
