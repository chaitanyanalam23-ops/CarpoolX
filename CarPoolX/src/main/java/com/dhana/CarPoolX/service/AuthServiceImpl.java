package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.AuthResponseDTO;
import com.dhana.CarPoolX.dto.LoginRequestDTO;
import com.dhana.CarPoolX.dto.UserRegistrationDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;
import com.dhana.CarPoolX.entity.Otp;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.exception.BusinessException;
import com.dhana.CarPoolX.mapper.UserMapper;
import com.dhana.CarPoolX.repository.OtpRepository;
import com.dhana.CarPoolX.repository.UserRepository;
import com.dhana.CarPoolX.security.JwtUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final JavaMailSender mailSender;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${org.email.domain}")
    private String orgDomain;

    @Value("${otp.expiry.minutes}")
    private int otpExpiryMinutes;

    /* ================= SEND OTP ================= */

    @Override
    public void sendOtp(String email) {

        validateOrgEmail(email);
        if(!userRepository.findByEmail(email).isEmpty()){
            throw new BusinessException("User already exist");
        }
        // throttle
        otpRepository.findTopByEmailOrderByExpiryTimeDesc(email)
                .filter(o -> o.getExpiryTime().isAfter(LocalDateTime.now()))
                .ifPresent(o -> {
                    throw new RuntimeException("OTP already sent");
                });

        String otp = generateOtp();

        Otp entity = new Otp();
        entity.setEmail(email);
        entity.setCode(otp);
        entity.setExpiryTime(
                LocalDateTime.now().plusMinutes(otpExpiryMinutes)
        );

        otpRepository.save(entity);
        sendOtpMail(email, otp);
    }

    /* ================= REGISTER ================= */

    @Override
    public UserResponseDTO register(UserRegistrationDTO request) {

        validateOrgEmail(request.getEmail());
        verifyOtp(request.getEmail(), request.getOtp());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("User already exists");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPrimaryDomain(request.getPrimaryDomain());
        user.setSubDomain(request.getSubDomain());
        user.setGender(request.getGender());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setVerified(true);
        user.setActive(true);

        userRepository.save(user);
        otpRepository.deleteByEmail(request.getEmail());

        return UserMapper.toDTO(user);
    }


    /* ================= LOGIN ================= */

    @Override
    public AuthResponseDTO login(LoginRequestDTO request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.isVerified()) {
            throw new RuntimeException("Email not verified");
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        System.out.println("Email Before JWT: " + user.getEmail());

        String token = jwtUtil.generateToken(user.getEmail());

        return new AuthResponseDTO(user.getId(),token,user.getEmail(),user.getFirstName());
    }

    /* ================= HELPERS ================= */

    private void validateOrgEmail(String email) {
        if (!email.endsWith("@" + orgDomain)) {
            throw new RuntimeException(
                    "Only organization emails allowed"
            );
        }
    }

    private void verifyOtp(String email, String otp) {

        Otp entity = otpRepository
                .findTopByEmailOrderByExpiryTimeDesc(email)
                .orElseThrow(() -> new RuntimeException("OTP not found"));

        if (entity.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }

        if (!entity.getCode().equals(otp)) {
            throw new RuntimeException("Invalid OTP");
        }
    }
    private String generateOtp() {
        return String.valueOf(
                new SecureRandom().nextInt(900000) + 100000
        );
    }

    private void sendOtpMail(String email, String otp) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(email);
        msg.setSubject("CarPoolX OTP Verification");
        msg.setText("Your OTP is: " + otp + "\nValid for 5 minutes.");
        mailSender.send(msg);
    }
}
