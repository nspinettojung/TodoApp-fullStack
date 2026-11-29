import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Task } from '../../core/models/task.model';
import { TaskService } from '../../core/service/task.service';

@Component({
  selector: 'app-todolist',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './todolist.component.html',
  styleUrl: './todolist.component.css',
})
export class TodolistComponent implements OnInit {
  private readonly taskService = inject(TaskService);

  tasks: Task[] = [];
  newTask = '';
  editingTaskId: number | null = null;
  editDraft = '';
  isLoading = false;
  errorMessage: string | null = null;

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.taskService
      .getTasks()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (tasks) => (this.tasks = tasks),
        error: () => (this.errorMessage = 'No se pudieron cargar las tareas.'),
      });
  }

  createTask(): void {
    const task = this.newTask.trim();
    if (!task) {
      this.errorMessage = 'La tarea no puede estar vacía.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.taskService
      .createTask({ task })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (created) => {
          this.tasks = [...this.tasks, created];
          this.newTask = '';
        },
        error: () => (this.errorMessage = 'No se pudo crear la tarea.'),
      });
  }

  startEdit(task: Task): void {
    this.editingTaskId = task.id;
    this.editDraft = task.task;
    this.errorMessage = null;
  }

  cancelEdit(): void {
    this.editingTaskId = null;
    this.editDraft = '';
  }

  saveEdit(id: number): void {
    const task = this.editDraft.trim();
    if (!task) {
      this.errorMessage = 'La tarea no puede estar vacía.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.taskService
      .updateTask(id, { task })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (updated) => {
          this.tasks = this.tasks.map((current) => (current.id === id ? updated : current));
          this.cancelEdit();
        },
        error: () => (this.errorMessage = 'No se pudo actualizar la tarea.'),
      });
  }

  deleteTask(id: number): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.taskService
      .deleteTask(id)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.tasks = this.tasks.filter((current) => current.id !== id);
          if (this.editingTaskId === id) {
            this.cancelEdit();
          }
        },
        error: () => (this.errorMessage = 'No se pudo eliminar la tarea.'),
      });
  }
}
