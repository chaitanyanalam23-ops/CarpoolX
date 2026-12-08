package com.dhana.CarPoolX.entity;

import com.dhana.CarPoolX.enums.RideStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Driver who created the ride
    @ManyToOne(optional = false)
    @JoinColumn(name = "driver_id")
    private User driver;

    private String source;
    private String destination;

    private Double fare;

    @Column(nullable = false)
    private Integer availableSeats;


    @Enumerated(EnumType.STRING)
    private RideStatus status;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime rideStartTime;


    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();

        if (this.status == null) {
            this.status = RideStatus.OPEN;
        }

        if (this.availableSeats == null) {
            this.availableSeats = 1; // default seat
        }
    }

}
