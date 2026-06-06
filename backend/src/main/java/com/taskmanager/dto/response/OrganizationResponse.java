package com.taskmanager.dto.response;

import com.taskmanager.entity.Organization;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class OrganizationResponse {
    private Long id;
    private String name;
    private String code;
    private String description;
    private Long ownerId;
    private String ownerName;

    public static OrganizationResponse from(Organization org) {
        return OrganizationResponse.builder()
                .id(org.getId())
                .name(org.getName())
                .code(org.getCode())
                .description(org.getDescription())
                .ownerId(org.getOwner() != null ? org.getOwner().getId() : null)
                .ownerName(org.getOwner() != null ? org.getOwner().getFullName() : null)
                .build();
    }
}
