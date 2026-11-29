package com.todoapp.server.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.todoapp.server.dto.TaskRequest;
import com.todoapp.server.dto.TaskResponse;
import com.todoapp.server.exception.TaskNotFoundException;
import com.todoapp.server.model.Task;
import com.todoapp.server.repository.TaskRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    @Test
    void findAllMapsEntitiesToResponses() {
        Task task = new Task("Comprar leche");
        task.setId(1L);
        when(taskRepository.findAll()).thenReturn(List.of(task));

        assertThat(taskService.findAll()).containsExactly(new TaskResponse(1L, "Comprar leche"));
    }

    @Test
    void createSavesAndReturnsCreatedTask() {
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> {
            Task saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        TaskResponse result = taskService.create(new TaskRequest("Comprar leche"));

        assertThat(result).isEqualTo(new TaskResponse(1L, "Comprar leche"));
        verify(taskRepository).save(any(Task.class));
    }

    @Test
    void updateChangesExistingTask() {
        Task existing = new Task("Antes");
        existing.setId(1L);
        when(taskRepository.findById(1L)).thenReturn(Optional.of(existing));

        TaskResponse result = taskService.update(1L, new TaskRequest("Después"));

        assertThat(result.task()).isEqualTo("Después");
        assertThat(existing.getTask()).isEqualTo("Después");
        verify(taskRepository, never()).save(any());
    }

    @Test
    void updateThrowsWhenTaskDoesNotExist() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> taskService.update(99L, new TaskRequest("Después")))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void deleteRemovesExistingTask() {
        when(taskRepository.existsById(1L)).thenReturn(true);

        taskService.delete(1L);

        verify(taskRepository).deleteById(1L);
    }

    @Test
    void deleteThrowsWhenTaskDoesNotExist() {
        when(taskRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> taskService.delete(99L))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessageContaining("99");
        verify(taskRepository, never()).deleteById(99L);
    }
}
