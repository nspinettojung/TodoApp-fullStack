package com.todoapp.server.service;

import com.todoapp.server.dto.TaskRequest;
import com.todoapp.server.dto.TaskResponse;
import com.todoapp.server.exception.TaskNotFoundException;
import com.todoapp.server.model.Task;
import com.todoapp.server.repository.TaskRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TaskService implements ITaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public List<TaskResponse> findAll() {
        return taskRepository.findAll().stream()
                .map(TaskService::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public TaskResponse create(TaskRequest request) {
        Task saved = taskRepository.save(new Task(request.task()));
        return toResponse(saved);
    }

    @Override
    @Transactional
    public TaskResponse update(Long id, TaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
        task.setTask(request.task());
        return toResponse(task);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new TaskNotFoundException(id);
        }
        taskRepository.deleteById(id);
    }

    private static TaskResponse toResponse(Task task) {
        return new TaskResponse(task.getId(), task.getTask());
    }
}
