package com.dhana.CarPoolX.repository;

import com.dhana.CarPoolX.entity.BlacklistedToken;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenBlacklistRepository
        extends JpaRepository<BlacklistedToken, Long> {

    boolean existsByJti(String jti);
}

