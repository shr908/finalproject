package com.taskmanager.service;

import com.taskmanager.dto.response.CommentResponse;
import com.taskmanager.entity.Comment;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ApiException;
import com.taskmanager.repository.CommentRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CommentResponse> list(Long userId, Long taskId) {
        Task task = loadAuthorizedTask(userId, taskId);
        return commentRepository.findByTaskIdOrderByCreatedAtAsc(task.getId())
                .stream().map(CommentResponse::from).toList();
    }

    @Transactional
    public CommentResponse create(Long userId, Long taskId, String content) {
        User author = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        Task task = loadAuthorizedTask(userId, taskId);
        Comment c = Comment.builder()
                .content(content)
                .task(task)
                .author(author)
                .build();
        return CommentResponse.from(commentRepository.save(c));
    }

    @Transactional
    public void delete(Long userId, Long commentId) {
        Comment c = commentRepository.findById(commentId)
                .orElseThrow(() -> ApiException.notFound("Comment not found"));
        if (!c.getAuthor().getId().equals(userId)) {
            throw ApiException.forbidden("Only the author can delete this comment");
        }
        commentRepository.delete(c);
    }

    private Task loadAuthorizedTask(Long userId, Long taskId) {
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getOrganization() == null) throw ApiException.badRequest("Not in an organization");
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> ApiException.notFound("Task not found"));
        if (!task.getOrganization().getId().equals(user.getOrganization().getId())) {
            throw ApiException.forbidden("Task not in your organization");
        }
        return task;
    }
}
