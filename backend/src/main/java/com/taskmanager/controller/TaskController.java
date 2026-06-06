package com.taskmanager.controller;

import com.taskmanager.dto.request.CommentRequest;
import com.taskmanager.dto.request.TaskRequest;
import com.taskmanager.dto.response.CommentResponse;
import com.taskmanager.dto.response.TaskResponse;
import com.taskmanager.exception.ApiException;
import com.taskmanager.security.UserPrincipal;
import com.taskmanager.service.CommentService;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/tasks")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TaskController {

    private final TaskService taskService;
    private final CommentService commentService;

    @GetMapping
    public ResponseEntity<Page<TaskResponse>> list(@AuthenticationPrincipal UserPrincipal me, Pageable pageable) {
        if (me.getOrganizationId() == null) throw ApiException.badRequest("Not in an organization");
        return ResponseEntity.ok(taskService.listForOrg(me.getOrganizationId(), pageable));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<TaskResponse>> mine(@AuthenticationPrincipal UserPrincipal me) {
        return ResponseEntity.ok(taskService.myTasks(me.getId()));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats(@AuthenticationPrincipal UserPrincipal me) {
        if (me.getOrganizationId() == null) throw ApiException.badRequest("Not in an organization");
        return ResponseEntity.ok(taskService.stats(me.getOrganizationId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> get(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        if (me.getOrganizationId() == null) throw ApiException.badRequest("Not in an organization");
        return ResponseEntity.ok(taskService.get(me.getOrganizationId(), id));
    }

    @PostMapping
    public ResponseEntity<TaskResponse> create(@AuthenticationPrincipal UserPrincipal me,
                                               @Valid @RequestBody TaskRequest req) {
        return ResponseEntity.ok(taskService.create(me.getId(), req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> update(@AuthenticationPrincipal UserPrincipal me,
                                               @PathVariable Long id,
                                               @Valid @RequestBody TaskRequest req) {
        return ResponseEntity.ok(taskService.update(me.getId(), id, req));
    }

    @PatchMapping("/{id}/assign/{assigneeId}")
    public ResponseEntity<TaskResponse> assign(@AuthenticationPrincipal UserPrincipal me,
                                               @PathVariable Long id,
                                               @PathVariable Long assigneeId) {
        return ResponseEntity.ok(taskService.assign(me.getId(), id, assigneeId));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<TaskResponse> progress(@AuthenticationPrincipal UserPrincipal me,
                                                 @PathVariable Long id,
                                                 @RequestParam int value) {
        return ResponseEntity.ok(taskService.updateProgress(me.getId(), id, value));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        taskService.delete(me.getId(), id);
        return ResponseEntity.noContent().build();
    }

    // Comments
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentResponse>> comments(@AuthenticationPrincipal UserPrincipal me,
                                                          @PathVariable Long id) {
        return ResponseEntity.ok(commentService.list(me.getId(), id));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> addComment(@AuthenticationPrincipal UserPrincipal me,
                                                      @PathVariable Long id,
                                                      @Valid @RequestBody CommentRequest req) {
        return ResponseEntity.ok(commentService.create(me.getId(), id, req.getContent()));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@AuthenticationPrincipal UserPrincipal me,
                                              @PathVariable Long commentId) {
        commentService.delete(me.getId(), commentId);
        return ResponseEntity.noContent().build();
    }
}
