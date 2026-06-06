package com.taskmanager.service;

import com.taskmanager.dto.request.TaskRequest;
import com.taskmanager.dto.response.TaskResponse;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ApiException;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<TaskResponse> listForOrg(Long organizationId, Pageable pageable) {
        return taskRepository.findByOrganizationId(organizationId, pageable).map(TaskResponse::from);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> myTasks(Long userId) {
        return taskRepository.findByAssigneeId(userId).stream().map(TaskResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse get(Long organizationId, Long taskId) {
        Task t = loadInOrg(organizationId, taskId);
        return TaskResponse.from(t);
    }

    @Transactional
    public TaskResponse create(Long userId, TaskRequest req) {
        User creator = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (creator.getOrganization() == null) throw ApiException.badRequest("Not in an organization");

        User assignee = null;
        if (req.getAssigneeId() != null) {
            assignee = loadAssignee(creator.getOrganization().getId(), req.getAssigneeId());
        }

        Task t = Task.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .status(req.getStatus() != null ? req.getStatus() : Task.TaskStatus.TODO)
                .priority(req.getPriority() != null ? req.getPriority() : Task.TaskPriority.MEDIUM)
                .dueDate(req.getDueDate())
                .progress(req.getProgress() != null ? req.getProgress() : 0)
                .organization(creator.getOrganization())
                .creator(creator)
                .assignee(assignee)
                .build();
        return TaskResponse.from(taskRepository.save(t));
    }

    @Transactional
    public TaskResponse update(Long userId, Long taskId, TaskRequest req) {
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getOrganization() == null) throw ApiException.badRequest("Not in an organization");
        Task t = loadInOrg(user.getOrganization().getId(), taskId);

        if (req.getTitle() != null) t.setTitle(req.getTitle());
        if (req.getDescription() != null) t.setDescription(req.getDescription());
        if (req.getStatus() != null) {
            t.setStatus(req.getStatus());
            if (req.getStatus() == Task.TaskStatus.DONE) t.setProgress(100);
        }
        if (req.getPriority() != null) t.setPriority(req.getPriority());
        if (req.getDueDate() != null) t.setDueDate(req.getDueDate());
        if (req.getProgress() != null) t.setProgress(req.getProgress());
        if (req.getAssigneeId() != null) {
            t.setAssignee(loadAssignee(user.getOrganization().getId(), req.getAssigneeId()));
        }
        return TaskResponse.from(taskRepository.save(t));
    }

    @Transactional
    public TaskResponse assign(Long userId, Long taskId, Long assigneeId) {
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getOrganization() == null) throw ApiException.badRequest("Not in an organization");
        Task t = loadInOrg(user.getOrganization().getId(), taskId);
        t.setAssignee(loadAssignee(user.getOrganization().getId(), assigneeId));
        return TaskResponse.from(taskRepository.save(t));
    }

    @Transactional
    public TaskResponse updateProgress(Long userId, Long taskId, int progress) {
        if (progress < 0 || progress > 100) throw ApiException.badRequest("progress must be 0..100");
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getOrganization() == null) throw ApiException.badRequest("Not in an organization");
        Task t = loadInOrg(user.getOrganization().getId(), taskId);
        t.setProgress(progress);
        if (progress == 100) t.setStatus(Task.TaskStatus.DONE);
        else if (progress > 0 && t.getStatus() == Task.TaskStatus.TODO) t.setStatus(Task.TaskStatus.IN_PROGRESS);
        return TaskResponse.from(taskRepository.save(t));
    }

    @Transactional
    public void delete(Long userId, Long taskId) {
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getOrganization() == null) throw ApiException.badRequest("Not in an organization");
        Task t = loadInOrg(user.getOrganization().getId(), taskId);
        taskRepository.delete(t);
    }

    @Transactional(readOnly = true)
    public Map<String, Long> stats(Long organizationId) {
        return Map.of(
                "todo", taskRepository.countByOrganizationIdAndStatus(organizationId, Task.TaskStatus.TODO),
                "inProgress", taskRepository.countByOrganizationIdAndStatus(organizationId, Task.TaskStatus.IN_PROGRESS),
                "inReview", taskRepository.countByOrganizationIdAndStatus(organizationId, Task.TaskStatus.IN_REVIEW),
                "done", taskRepository.countByOrganizationIdAndStatus(organizationId, Task.TaskStatus.DONE),
                "cancelled", taskRepository.countByOrganizationIdAndStatus(organizationId, Task.TaskStatus.CANCELLED)
        );
    }

    private Task loadInOrg(Long organizationId, Long taskId) {
        Task t = taskRepository.findById(taskId)
                .orElseThrow(() -> ApiException.notFound("Task not found"));
        if (!t.getOrganization().getId().equals(organizationId)) {
            throw ApiException.forbidden("Task not in your organization");
        }
        return t;
    }

    private User loadAssignee(Long organizationId, Long assigneeId) {
        User assignee = userRepository.findById(assigneeId)
                .orElseThrow(() -> ApiException.notFound("Assignee not found"));
        if (assignee.getOrganization() == null
                || !assignee.getOrganization().getId().equals(organizationId)) {
            throw ApiException.badRequest("Assignee is not in your organization");
        }
        return assignee;
    }
}
