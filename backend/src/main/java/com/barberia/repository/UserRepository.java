package com.barberia.repository;

import com.barberia.entity.Role;
import com.barberia.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    List<User> findAllByOrderByFullNameAsc();

    List<User> findByActiveTrueOrderByFullNameAsc();

    List<User> findByRoleAndActiveTrueOrderByFullNameAsc(Role role);
}

