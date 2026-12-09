package com.barberia.service;

import com.barberia.dto.user.UserRequest;
import com.barberia.dto.user.UserResponse;
import com.barberia.dto.user.UserUpdateRequest;
import com.barberia.entity.Role;
import com.barberia.entity.User;
import com.barberia.exception.BusinessRuleException;
import com.barberia.exception.ResourceNotFoundException;
import com.barberia.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        return userRepository.findAllByOrderByFullNameAsc()
                .stream()
                .map(UserResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findActiveBarbers() {
        return userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(Role.EMPLEADO)
                .stream()
                .map(UserResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse findById(Long id) {
        User user = getOrThrow(id);
        return UserResponse.fromEntity(user);
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessRuleException("Ya existe un usuario registrado con ese correo electronico.", HttpStatus.CONFLICT);
        }

        User user = new User(
                request.getFullName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                request.getPhone() != null ? request.getPhone().trim() : null,
                request.getRole(),
                request.getActive() != null ? request.getActive() : true
        );
        return UserResponse.fromEntity(userRepository.save(user));
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest request) {
        User user = getOrThrow(id);
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, id)) {
            throw new BusinessRuleException("Otro usuario ya utiliza ese correo electronico.", HttpStatus.CONFLICT);
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setRole(request.getRole());

        if (request.getActive() != null) {
            user.setActive(request.getActive());
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            if (request.getPassword().trim().length() < 6) {
                throw new BusinessRuleException("La nueva contrasena debe tener al menos 6 caracteres.");
            }
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return UserResponse.fromEntity(userRepository.save(user));
    }

    @Transactional
    public UserResponse toggleStatus(Long id, Long currentUserId) {
        User user = getOrThrow(id);
        if (user.getId().equals(currentUserId) && Boolean.TRUE.equals(user.getActive())) {
            throw new BusinessRuleException("No puedes desactivar tu propia cuenta mientras tienes sesion activa.");
        }
        user.setActive(!Boolean.TRUE.equals(user.getActive()));
        return UserResponse.fromEntity(userRepository.save(user));
    }

    private User getOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con id: " + id));
    }
}
