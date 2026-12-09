package com.barberia.security;

import com.barberia.entity.Role;
import com.barberia.entity.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    @Test
    void shouldGenerateAndValidateTokenForActiveUser() {
        JwtService jwtService = new JwtService("TestSecretKeyForBarberiaUnitTests2026!!", 3600000L);

        User user = new User("Admin Test", "admin@barberia.com", "hashed", "7770000000", Role.SUPER_ADMIN, true);
        user.setId(1L);
        CustomUserDetails details = new CustomUserDetails(user);

        String token = jwtService.generateToken(details);
        assertNotNull(token);
        assertEquals("admin@barberia.com", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, details));

        user.setActive(false);
        CustomUserDetails disabledDetails = new CustomUserDetails(user);
        assertFalse(jwtService.isTokenValid(token, disabledDetails));
    }
}

