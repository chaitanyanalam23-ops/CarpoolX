package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.Otp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OtpRepository extends JpaRepository<Otp, Long> {

    Optional<Otp> findByEmailAndCode(String email, String code);

    Optional<Otp> findTopByEmailOrderByExpiryTimeDesc(String email);

    void deleteByEmail(String email);
}

