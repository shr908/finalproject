package com.taskmanager.dto.response;

import com.taskmanager.entity.Invitation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
@AllArgsConstructor
public class InvitationResponse {
    private Long id;
    private String email;
    private String token;
    private String status;
    private Instant expiresAt;
    private Instant createdAt;
    private String invitedByName;
    private String organizationName;
    private String inviteLink;

    public static InvitationResponse from(Invitation inv, String frontendBase) {
        return InvitationResponse.builder()
                .id(inv.getId())
                .email(inv.getEmail())
                .token(inv.getToken())
                .status(inv.getStatus().name())
                .expiresAt(inv.getExpiresAt())
                .createdAt(inv.getCreatedAt())
                .invitedByName(inv.getInvitedBy().getFullName())
                .organizationName(inv.getOrganization().getName())
                .inviteLink(frontendBase + "/invite/" + inv.getToken())
                .build();
    }
}
