package com.taskmanager.dto.request;

import com.taskmanager.entity.Task;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class TaskRequest {
    @NotBlank @Size(max = 200)
    private String title;
    @Size(max = 5000)
    private String description;
    private Task.TaskStatus status;
    private Task.TaskPriority priority;
    private LocalDate dueDate;
    private Long assigneeId;
    @Min(0) @Max(100)
    private Integer progress;
}
