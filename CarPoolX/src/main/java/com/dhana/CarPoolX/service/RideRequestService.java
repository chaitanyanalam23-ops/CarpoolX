package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.RideRequest;

import java.util.List;

public interface RideRequestService {

    RideRequest requestRide(Long rideId, Long passengerId);

    RideRequest acceptRideRequest(Long requestId,Long driverId);

    List<RideRequest> getRequestsForRide(Long rideId);

    List<RideRequest> getRequestsByPassenger(Long passengerId);

//    void cancelRide(Long rideId, Long driverId);
    boolean existsByRideIdAndPassengerId(Long rideId, Long passengerId);
    void cancelRideRequest(Long requestId, Long passengerId);

    // Inside RideRequestService.java
    void rejectRideRequest(Long requestId, Long driverId);
}
