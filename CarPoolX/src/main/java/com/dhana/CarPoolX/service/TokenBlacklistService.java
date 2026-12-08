package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.entity.BlacklistedToken;
import com.dhana.CarPoolX.repository.TokenBlacklistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class TokenBlacklistService {

    private final TokenBlacklistRepository repository;

    public void blacklist(String jti, Date expiry) {
        repository.save(
                new BlacklistedToken(
                        null,
                        jti,
                        expiry.toInstant()
                                .atZone(ZoneId.systemDefault())
                                .toLocalDateTime()
                )
        );
    }

    public boolean isBlacklisted(String jti) {
        return repository.existsByJti(jti);
    }
}

