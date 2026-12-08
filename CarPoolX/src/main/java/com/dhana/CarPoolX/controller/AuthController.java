package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.dto.AuthResponseDTO;
import com.dhana.CarPoolX.dto.LoginRequestDTO;
import com.dhana.CarPoolX.dto.UserRegistrationDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;
import com.dhana.CarPoolX.security.JwtUtil;
import com.dhana.CarPoolX.service.AuthService;
import com.dhana.CarPoolX.service.TokenBlacklistService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Date;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final TokenBlacklistService tokenBlacklistService;

    @PostMapping("/send-otp")
    public void sendOtp(@RequestParam String email) {
        authService.sendOtp(email);
    }

    @PostMapping("/register")
    public UserResponseDTO register(
            @Valid @RequestBody UserRegistrationDTO request
    ) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponseDTO login(
            @Valid @RequestBody LoginRequestDTO request
    ) {
        return authService.login(request);
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest request) {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {

            String token = authHeader.substring(7);

            String jti = jwtUtil.extractJti(token);
            Date expiry = jwtUtil.extractExpiration(token);

            tokenBlacklistService.blacklist(jti, expiry);
        }
    }

}
