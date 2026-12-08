package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.CreateRideDTO;
import com.dhana.CarPoolX.dto.RideResponseDTO;

import java.util.List;

public interface RideService {

    RideResponseDTO createRide(CreateRideDTO request);

    List<RideResponseDTO> getAvailableRides();

    void startRide(Long rideId, Long driverId);

    void completeRide(Long rideId, Long driverId);

    void cancelRide(Long rideId, Long driverId);

    List<RideResponseDTO> getRidesByDriver(Long driverId);

}

