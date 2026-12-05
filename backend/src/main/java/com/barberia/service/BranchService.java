package com.barberia.service;

import com.barberia.dto.branch.BranchRequest;
import com.barberia.dto.branch.BranchResponse;
import com.barberia.entity.Branch;
import com.barberia.exception.BusinessRuleException;
import com.barberia.exception.ResourceNotFoundException;
import com.barberia.repository.BranchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BranchService {

    private final BranchRepository branchRepository;

    public BranchService(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @Transactional(readOnly = true)
    public List<BranchResponse> findAll() {
        return branchRepository.findAllByOrderByNameAsc()
                .stream()
                .map(BranchResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BranchResponse> findActive() {
        return branchRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(BranchResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public BranchResponse findById(Long id) {
        return BranchResponse.fromEntity(getOrThrow(id));
    }

    @Transactional
    public BranchResponse create(BranchRequest request) {
        validateSchedule(request);
        String name = request.getName().trim();
        if (branchRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessRuleException("Ya existe una sucursal con el nombre: " + name, HttpStatus.CONFLICT);
        }

        Branch branch = new Branch(
                name,
                request.getAddress().trim(),
                request.getOpenTime(),
                request.getCloseTime(),
                request.getActive() != null ? request.getActive() : true
        );
        return BranchResponse.fromEntity(branchRepository.save(branch));
    }

    @Transactional
    public BranchResponse update(Long id, BranchRequest request) {
        validateSchedule(request);
        Branch branch = getOrThrow(id);
        String name = request.getName().trim();
        if (branchRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessRuleException("Ya existe otra sucursal con el nombre: " + name, HttpStatus.CONFLICT);
        }

        branch.setName(name);
        branch.setAddress(request.getAddress().trim());
        branch.setOpenTime(request.getOpenTime());
        branch.setCloseTime(request.getCloseTime());
        if (request.getActive() != null) {
            branch.setActive(request.getActive());
        }
        return BranchResponse.fromEntity(branchRepository.save(branch));
    }

    @Transactional
    public BranchResponse toggleStatus(Long id) {
        Branch branch = getOrThrow(id);
        branch.setActive(!Boolean.TRUE.equals(branch.getActive()));
        return BranchResponse.fromEntity(branchRepository.save(branch));
    }

    @Transactional
    public void delete(Long id) {
        Branch branch = getOrThrow(id);
        branchRepository.delete(branch);
    }

    private void validateSchedule(BranchRequest request) {
        if (!request.getCloseTime().isAfter(request.getOpenTime())) {
            throw new BusinessRuleException("La hora de cierre debe ser posterior a la hora de apertura.");
        }
    }

    private Branch getOrThrow(Long id) {
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal no encontrada con id: " + id));
    }
}
