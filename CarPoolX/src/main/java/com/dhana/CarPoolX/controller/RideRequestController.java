package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.dto.RideRequestCreateDTO;
import com.dhana.CarPoolX.dto.RideRequestResponseDTO;
import com.dhana.CarPoolX.dto.RideRequestActionDTO;
import com.dhana.CarPoolX.entity.RideRequest;
import com.dhana.CarPoolX.enums.RideRequestStatus;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.service.RideRequestService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;


//@Tag(name = "Ride Request APIs", description = "Passenger → Driver ride request flow")
@RestController
@RequestMapping("/api/ride-requests")
@RequiredArgsConstructor
public class RideRequestController {

    private final RideRequestService rideRequestService;

    // Passenger requests a ride
    @PostMapping("/request")
    public RideRequestResponseDTO createRequest(@Valid @RequestBody RideRequestCreateDTO dto) {
        boolean flag=rideRequestService.existsByRideIdAndPassengerId(dto.getRideId(), dto.getPassengerId());
        if(flag) throw new BusinessException("You have already requested for this ride");
        RideRequest request = rideRequestService.requestRide(dto.getRideId(), dto.getPassengerId());
        return mapToResponse(request);
    }

    // Driver accepts a request
    @PostMapping("/accept")
    public RideRequestResponseDTO acceptRequest(@RequestBody RideRequestActionDTO dto) {
        RideRequest request = rideRequestService.acceptRideRequest(dto.getRequestId(), dto.getDriverId());
        return mapToResponse(request);
    }

    // Inside RideRequestController.java

    @PostMapping("/{requestId}/reject")
    public void rejectRequest(
            @PathVariable Long requestId,
            @RequestParam Long driverId // Passing driverId for security verification
    ) {
        rideRequestService.rejectRideRequest(requestId, driverId);
    }

    // List requests for a ride (driver view)
    @GetMapping("/ride/{rideId}")
    public List<RideRequestResponseDTO> getRequestsForRide(@PathVariable Long rideId) {
        return rideRequestService.getRequestsForRide(rideId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // List requests by passenger
    @GetMapping("/passenger/{passengerId}")
    public List<RideRequestResponseDTO> getRequestsByPassenger(@PathVariable Long passengerId) {
        return rideRequestService.getRequestsByPassenger(passengerId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Utility method to convert entity → response DTO
    private RideRequestResponseDTO mapToResponse(RideRequest request) {
        return RideRequestResponseDTO.builder()
                .requestId(request.getId())
                .rideId(request.getRide().getId())
                .driverId(request.getRide().getDriver().getId())
                .passengerId(request.getPassenger().getId())
                .passengerEmail(request.getPassenger().getEmail())
                .status(request.getStatus())
                .build();
    }
}
