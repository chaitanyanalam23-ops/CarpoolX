package com.dhana.CarPoolX.enums;

public enum RideStatus {
    OPEN,          // Ride created, accepting requests
    FULL,          // Seats filled (optional MVP)
    IN_PROGRESS,   // Ride started
    COMPLETED,     // Ride finished
    CANCELLED      // Cancelled by driver
}

