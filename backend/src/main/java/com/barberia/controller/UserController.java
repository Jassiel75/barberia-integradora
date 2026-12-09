package com.barberia.controller;

import com.barberia.dto.user.UserRequest;
import com.barberia.dto.user.UserResponse;
import com.barberia.dto.user.UserUpdateRequest;
import com.barberia.security.CustomUserDetails;
import com.barberia.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<UserResponse> listAll() {
        return userService.findAll();
    }

    @GetMapping("/barbers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'EMPLEADO')")
    public List<UserResponse> listActiveBarbers() {
        return userService.findActiveBarbers();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserResponse getById(@PathVariable Long id) {
        return userService.findById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody UserRequest payload) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.create(payload));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserResponse modify(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest payload) {
        return userService.update(id, payload);
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserResponse toggleActive(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return userService.toggleStatus(id, currentUser.getId());
    }
}
