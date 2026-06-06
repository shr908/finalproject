package com.taskmanager.controller;

import com.taskmanager.dto.request.CreateOrganizationRequest;
import com.taskmanager.dto.request.InviteRequest;
import com.taskmanager.dto.response.InvitationResponse;
import com.taskmanager.dto.response.OrganizationResponse;
import com.taskmanager.dto.response.UserResponse;
import com.taskmanager.exception.ApiException;
import com.taskmanager.security.UserPrincipal;
import com.taskmanager.service.InvitationService;
import com.taskmanager.service.OrganizationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;
    private final InvitationService invitationService;

    /** Public lookup of org by code (used in signup flow). */
    @GetMapping("/lookup/{code}")
    public ResponseEntity<OrganizationResponse> lookup(@PathVariable String code) {
        return ResponseEntity.ok(organizationService.lookup(code));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrganizationResponse> myOrg(@AuthenticationPrincipal UserPrincipal me) {
        if (me.getOrganizationId() == null) throw ApiException.notFound("No organization");
        return ResponseEntity.ok(organizationService.getById(me.getOrganizationId()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrganizationResponse> create(@AuthenticationPrincipal UserPrincipal me,
                                                       @Valid @RequestBody CreateOrganizationRequest req) {
        return ResponseEntity.ok(organizationService.create(me.getId(), req));
    }

    @PostMapping("/join/{code}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrganizationResponse> join(@AuthenticationPrincipal UserPrincipal me,
                                                     @PathVariable String code) {
        return ResponseEntity.ok(organizationService.joinByCode(me.getId(), code));
    }

    @GetMapping("/members")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<UserResponse>> members(@AuthenticationPrincipal UserPrincipal me) {
        if (me.getOrganizationId() == null) throw ApiException.badRequest("Not in an organization");
        return ResponseEntity.ok(organizationService.members(me.getOrganizationId()));
    }

    @DeleteMapping("/members/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> removeMember(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long userId) {
        organizationService.removeMember(me.getId(), userId);
        return ResponseEntity.noContent().build();
    }

    // Invitations
    @PostMapping("/invitations")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InvitationResponse> invite(@AuthenticationPrincipal UserPrincipal me,
                                                     @Valid @RequestBody InviteRequest req) {
        return ResponseEntity.ok(invitationService.invite(me.getId(), req.getEmail()));
    }

    @GetMapping("/invitations")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<InvitationResponse>> invitations(@AuthenticationPrincipal UserPrincipal me) {
        if (me.getOrganizationId() == null) throw ApiException.badRequest("Not in an organization");
        return ResponseEntity.ok(invitationService.listForOrg(me.getOrganizationId()));
    }

    @DeleteMapping("/invitations/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> revoke(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        invitationService.revoke(me.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/invitations/token/{token}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InvitationResponse> lookupInvite(@PathVariable String token) {
        return ResponseEntity.ok(invitationService.lookup(token));
    }

    @PostMapping("/invitations/token/{token}/accept")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InvitationResponse> acceptInvite(@AuthenticationPrincipal UserPrincipal me,
                                                           @PathVariable String token) {
        return ResponseEntity.ok(invitationService.accept(me.getId(), token));
    }
}
