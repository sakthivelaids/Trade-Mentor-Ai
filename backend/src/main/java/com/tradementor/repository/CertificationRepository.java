package com.tradementor.repository;

import com.tradementor.model.Certification;
import com.tradementor.model.Certification.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CertificationRepository extends JpaRepository<Certification, Long> {
    List<Certification> findByUserId(Long userId);
    List<Certification> findByUserIdAndStatus(Long userId, Status status);
    long countByUserIdAndStatus(Long userId, Status status);
}
