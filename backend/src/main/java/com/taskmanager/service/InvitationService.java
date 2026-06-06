package com.taskmanager.service;

import com.taskmanager.dto.response.InvitationResponse;
import com.taskmanager.entity.Invitation;
import com.taskmanager.entity.Organization;
import com.taskmanager.entity.Role;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ApiException;
import com.taskmanager.repository.InvitationRepository;
import com.taskmanager.repository.OrganizationRepository;
import com.taskmanager.repository.RoleRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvitationService {

    private final InvitationRepository invitationRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Transactional
    public InvitationResponse invite(Long inviterUserId, String email) {
        User inviter = userRepository.findById(inviterUserId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (inviter.getOrganization() == null) throw ApiException.badRequest("You are not in an organization");

        Organization org = inviter.getOrganization();
        invitationRepository.findByEmailAndOrganizationIdAndStatus(
                        email.toLowerCase(), org.getId(), Invitation.InvitationStatus.PENDING)
                .ifPresent(existing -> { throw ApiException.conflict("Invitation already exists"); });

        Invitation inv = Invitation.builder()
                .email(email.toLowerCase())
                .token(UUID.randomUUID().toString().replace("-", ""))
                .organization(org)
                .invitedBy(inviter)
                .status(Invitation.InvitationStatus.PENDING)
                .expiresAt(Instant.now().plus(7, ChronoUnit.DAYS))
                .build();
        inv = invitationRepository.save(inv);
        return InvitationResponse.from(inv, frontendBase());
    }

    @Transactional(readOnly = true)
    public List<InvitationResponse> listForOrg(Long organizationId) {
        return invitationRepository.findByOrganizationId(organizationId).stream()
                .map(i -> InvitationResponse.from(i, frontendBase()))
                .toList();
    }

    @Transactional
    public void revoke(Long inviterUserId, Long invitationId) {
        Invitation inv = invitationRepository.findById(invitationId)
                .orElseThrow(() -> ApiException.notFound("Invitation not found"));
        User actor = userRepository.findById(inviterUserId).orElseThrow();
        if (actor.getOrganization() == null
                || !inv.getOrganization().getId().equals(actor.getOrganization().getId())) {
            throw ApiException.forbidden("Not your organization");
        }
        inv.setStatus(Invitation.InvitationStatus.REVOKED);
        invitationRepository.save(inv);
    }

    @Transactional(readOnly = true)
    public InvitationResponse lookup(String token) {
        Invitation inv = invitationRepository.findByToken(token)
                .orElseThrow(() -> ApiException.notFound("Invitation not found"));
        return InvitationResponse.from(inv, frontendBase());
    }

    @Transactional
    public InvitationResponse accept(Long userId, String token) {
        Invitation inv = invitationRepository.findByToken(token)
                .orElseThrow(() -> ApiException.notFound("Invitation not found"));
        if (inv.getStatus() != Invitation.InvitationStatus.PENDING) {
            throw ApiException.badRequest("Invitation is " + inv.getStatus().name().toLowerCase());
        }
        if (inv.getExpiresAt().isBefore(Instant.now())) {
            inv.setStatus(Invitation.InvitationStatus.EXPIRED);
            invitationRepository.save(inv);
            throw ApiException.badRequest("Invitation expired");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (!user.getEmail().equalsIgnoreCase(inv.getEmail())) {
            throw ApiException.forbidden("Invitation was not sent to this account");
        }
        if (user.getOrganization() != null) throw ApiException.conflict("Already in an organization");

        user.setOrganization(inv.getOrganization());
        Role member = roleRepository.findByName(Role.RoleName.ROLE_ORG_MEMBER).orElseThrow();
        user.getRoles().add(member);
        userRepository.save(user);

        inv.setStatus(Invitation.InvitationStatus.ACCEPTED);
        invitationRepository.save(inv);
        return InvitationResponse.from(inv, frontendBase());
    }

    private String frontendBase() {
        return allowedOrigins.split(",")[0];
    }
}
