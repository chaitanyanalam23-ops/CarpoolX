package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.AuthResponseDTO;
import com.dhana.CarPoolX.dto.LoginRequestDTO;
import com.dhana.CarPoolX.dto.UserRegistrationDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;

public interface AuthService {

    void sendOtp(String email);

    UserResponseDTO register(UserRegistrationDTO request);

    AuthResponseDTO login(LoginRequestDTO request);
}

