package com.todoapp.server.service;

import com.todoapp.server.dto.TaskRequest;
import com.todoapp.server.dto.TaskResponse;
import java.util.List;

public interface ITaskService {

    List<TaskResponse> findAll();

    TaskResponse create(TaskRequest request);

    TaskResponse update(Long id, TaskRequest request);

    void delete(Long id);
}
