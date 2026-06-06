package com.taskmanager.service;

import com.taskmanager.dto.request.CreateOrganizationRequest;
import com.taskmanager.dto.response.OrganizationResponse;
import com.taskmanager.dto.response.UserResponse;
import com.taskmanager.entity.Organization;
import com.taskmanager.entity.Role;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ApiException;
import com.taskmanager.repository.OrganizationRepository;
import com.taskmanager.repository.RoleRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AuthService authService;

    @Transactional(readOnly = true)
    public OrganizationResponse lookup(String code) {
        Organization org = organizationRepository.findByCode(code.toUpperCase())
                .orElseThrow(() -> ApiException.notFound("Organization not found"));
        return OrganizationResponse.from(org);
    }

    @Transactional(readOnly = true)
    public OrganizationResponse getById(Long id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Organization not found"));
        return OrganizationResponse.from(org);
    }

    @Transactional
    public OrganizationResponse create(Long userId, CreateOrganizationRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (user.getOrganization() != null) {
            throw ApiException.conflict("User already belongs to an organization");
        }
        Organization org = Organization.builder()
                .name(req.getName())
                .description(req.getDescription())
                .code(authService.generateUniqueOrgCode())
                .owner(user)
                .build();
        org = organizationRepository.save(org);

        user.setOrganization(org);
        Role owner = roleRepository.findByName(Role.RoleName.ROLE_ORG_OWNER).orElseThrow();
        user.getRoles().add(owner);
        userRepository.save(user);
        return OrganizationResponse.from(org);
    }

    @Transactional
    public OrganizationResponse joinByCode(Long userId, String code) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (user.getOrganization() != null) {
            throw ApiException.conflict("User already belongs to an organization");
        }
        Organization org = organizationRepository.findByCode(code.toUpperCase())
                .orElseThrow(() -> ApiException.notFound("Organization code not found"));
        user.setOrganization(org);
        Role member = roleRepository.findByName(Role.RoleName.ROLE_ORG_MEMBER).orElseThrow();
        user.getRoles().add(member);
        userRepository.save(user);
        return OrganizationResponse.from(org);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> members(Long organizationId) {
        return userRepository.findByOrganizationId(organizationId).stream()
                .map(UserResponse::from).toList();
    }

    @Transactional
    public void removeMember(Long actingUserId, Long memberUserId) {
        User actor = userRepository.findById(actingUserId).orElseThrow();
        User member = userRepository.findById(memberUserId)
                .orElseThrow(() -> ApiException.notFound("Member not found"));
        if (actor.getOrganization() == null || member.getOrganization() == null
                || !actor.getOrganization().getId().equals(member.getOrganization().getId())) {
            throw ApiException.forbidden("Not in same organization");
        }
        boolean isOwner = actor.getRoles().stream()
                .anyMatch(r -> r.getName() == Role.RoleName.ROLE_ORG_OWNER);
        if (!isOwner) throw ApiException.forbidden("Only organization owners can remove members");
        if (member.getId().equals(actor.getId())) throw ApiException.badRequest("Cannot remove yourself");
        member.setOrganization(null);
        member.getRoles().removeIf(r -> r.getName() == Role.RoleName.ROLE_ORG_MEMBER
                || r.getName() == Role.RoleName.ROLE_ORG_OWNER);
        userRepository.save(member);
    }
}
