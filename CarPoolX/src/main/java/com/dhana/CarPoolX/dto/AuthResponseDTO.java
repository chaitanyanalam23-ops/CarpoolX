package com.dhana.CarPoolX.dto;


import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponseDTO {

    private long userId;
    private String token;
    private String userEmail;
    private String firstName;
    // later → add token here
    // private String accessToken;
}

