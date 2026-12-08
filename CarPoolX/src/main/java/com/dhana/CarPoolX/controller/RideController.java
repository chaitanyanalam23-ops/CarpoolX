package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.dto.CreateRideDTO;
import com.dhana.CarPoolX.dto.RideResponseDTO;
import com.dhana.CarPoolX.service.RideRequestService;
import com.dhana.CarPoolX.service.RideService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@RequiredArgsConstructor
public class RideController {

    private final RideService rideService;

    private final RideRequestService rideRequestService;

    @PostMapping
    public RideResponseDTO createRide(@Valid @RequestBody CreateRideDTO request) {
        return rideService.createRide(request);
    }

    @GetMapping("/driver/{driverId}")
    public List<RideResponseDTO> getRidesByDriver(@PathVariable Long driverId) {
        return rideService.getRidesByDriver(driverId);
    }


    @GetMapping("/available")
    public List<RideResponseDTO> getAvailableRides() {
        return rideService.getAvailableRides();
    }

    @PostMapping("/{rideId}/start")
    public void startRide(@PathVariable Long rideId,
                          @RequestParam Long driverId) {
        rideService.startRide(rideId, driverId);
    }

    @PostMapping("/{rideId}/complete")
    public void completeRide(@PathVariable Long rideId,
                             @RequestParam Long driverId) {
        rideService.completeRide(rideId, driverId);
    }

    @PostMapping("/{rideId}/cancel")
    public void cancelRide(@PathVariable Long rideId,
                           @RequestParam Long driverId) {
        rideService.cancelRide(rideId, driverId);
    }

    @PostMapping("/requests/{rideId}/cancel")
    public void cancelRideRequest(@PathVariable Long rideId,
                                  @RequestParam Long passengerId) {
        rideRequestService.cancelRideRequest(rideId, passengerId);
    }


}
