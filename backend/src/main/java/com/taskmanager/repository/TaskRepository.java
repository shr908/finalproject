package com.taskmanager.repository;

import com.taskmanager.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    Page<Task> findByOrganizationId(Long organizationId, Pageable pageable);
    List<Task> findByOrganizationIdAndAssigneeId(Long organizationId, Long assigneeId);
    List<Task> findByAssigneeId(Long assigneeId);
    long countByOrganizationIdAndStatus(Long organizationId, Task.TaskStatus status);
}
