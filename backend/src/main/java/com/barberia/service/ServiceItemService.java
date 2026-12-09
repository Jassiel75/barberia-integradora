package com.barberia.service;

import com.barberia.dto.service.ServiceItemRequest;
import com.barberia.dto.service.ServiceItemResponse;
import com.barberia.entity.ServiceItem;
import com.barberia.exception.BusinessRuleException;
import com.barberia.exception.ResourceNotFoundException;
import com.barberia.repository.ServiceItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServiceItemService {

    private final ServiceItemRepository serviceItemRepository;

    public ServiceItemService(ServiceItemRepository serviceItemRepository) {
        this.serviceItemRepository = serviceItemRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceItemResponse> findAll() {
        return serviceItemRepository.findAllByOrderByNameAsc()
                .stream()
                .map(ServiceItemResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceItemResponse> findActive() {
        return serviceItemRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(ServiceItemResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServiceItemResponse findById(Long id) {
        return ServiceItemResponse.fromEntity(getOrThrow(id));
    }

    @Transactional
    public ServiceItemResponse create(ServiceItemRequest request) {
        String name = request.getName().trim();
        if (serviceItemRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessRuleException("Ya existe un servicio con el nombre: " + name, HttpStatus.CONFLICT);
        }

        ServiceItem item = new ServiceItem(
                name,
                request.getDescription() != null ? request.getDescription().trim() : null,
                request.getPrice(),
                request.getDurationMinutes(),
                request.getActive() != null ? request.getActive() : true
        );
        return ServiceItemResponse.fromEntity(serviceItemRepository.save(item));
    }

    @Transactional
    public ServiceItemResponse update(Long id, ServiceItemRequest request) {
        ServiceItem item = getOrThrow(id);
        String name = request.getName().trim();
        if (serviceItemRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessRuleException("Ya existe otro servicio con el nombre: " + name, HttpStatus.CONFLICT);
        }

        item.setName(name);
        item.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        item.setPrice(request.getPrice());
        item.setDurationMinutes(request.getDurationMinutes());
        if (request.getActive() != null) {
            item.setActive(request.getActive());
        }
        return ServiceItemResponse.fromEntity(serviceItemRepository.save(item));
    }

    @Transactional
    public ServiceItemResponse toggleStatus(Long id) {
        ServiceItem item = getOrThrow(id);
        item.setActive(!Boolean.TRUE.equals(item.getActive()));
        return ServiceItemResponse.fromEntity(serviceItemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        ServiceItem item = getOrThrow(id);
        serviceItemRepository.delete(item);
    }

    private ServiceItem getOrThrow(Long id) {
        return serviceItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado con id: " + id));
    }
}
