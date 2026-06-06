package com.taskmanager.dto.response;

import com.taskmanager.entity.Task;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private LocalDate dueDate;
    private Integer progress;
    private Long organizationId;
    private Long assigneeId;
    private String assigneeName;
    private Long creatorId;
    private String creatorName;
    private Instant createdAt;
    private Instant updatedAt;
    private int commentCount;

    public static TaskResponse from(Task t) {
        return TaskResponse.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .status(t.getStatus().name())
                .priority(t.getPriority().name())
                .dueDate(t.getDueDate())
                .progress(t.getProgress())
                .organizationId(t.getOrganization().getId())
                .assigneeId(t.getAssignee() != null ? t.getAssignee().getId() : null)
                .assigneeName(t.getAssignee() != null ? t.getAssignee().getFullName() : null)
                .creatorId(t.getCreator().getId())
                .creatorName(t.getCreator().getFullName())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .commentCount(t.getComments() != null ? t.getComments().size() : 0)
                .build();
    }
}
