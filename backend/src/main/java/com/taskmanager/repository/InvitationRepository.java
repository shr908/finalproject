package com.taskmanager.repository;

import com.taskmanager.entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvitationRepository extends JpaRepository<Invitation, Long> {
    Optional<Invitation> findByToken(String token);
    List<Invitation> findByOrganizationId(Long organizationId);
    Optional<Invitation> findByEmailAndOrganizationIdAndStatus(String email, Long orgId, Invitation.InvitationStatus status);
}
