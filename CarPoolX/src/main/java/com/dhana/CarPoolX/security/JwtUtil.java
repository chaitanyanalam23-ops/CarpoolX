package com.dhana.CarPoolX.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.UUID;

@Component
public class JwtUtil {

    private static final String SECRET =
            "THIS_IS_A_32_BYTE_MINIMUM_SECRET_KEY_123456";

    private static final long EXPIRATION_MS = 1000 * 60 * 60 * 24; // 24h

    private final Key key =
            Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));

    /* ---------------- TOKEN GENERATION ---------------- */

    public String generateToken(String email) {

        return Jwts.builder()
                .setId(UUID.randomUUID().toString())   // ✅ jti
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis() + EXPIRATION_MS)
                )
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /* ---------------- EXTRACTION ---------------- */

    public String extractUsername(String token) {
        return getClaims(token).getSubject();
    }

    public String extractJti(String token) {
        return getClaims(token).getId();
    }

    public Date extractExpiration(String token) {
        return getClaims(token).getExpiration();
    }

    /* ---------------- VALIDATION ---------------- */

    public boolean validateToken(String token) {
        try {
            getClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    /* ---------------- INTERNAL ---------------- */

    private Claims getClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
