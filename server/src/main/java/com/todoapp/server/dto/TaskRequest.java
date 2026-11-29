package com.todoapp.server.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TaskRequest(
        @NotBlank(message = "Task must not be blank")
        @Size(max = 255, message = "Task must not exceed 255 characters")
        String task) {
}
