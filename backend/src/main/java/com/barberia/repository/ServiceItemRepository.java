package com.barberia.repository;

import com.barberia.entity.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    List<ServiceItem> findAllByOrderByNameAsc();

    List<ServiceItem> findByActiveTrueOrderByNameAsc();
}

