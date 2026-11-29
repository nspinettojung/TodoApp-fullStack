import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Task } from '../../core/models/task.model';
import { TaskService } from '../../core/service/task.service';
import { TodolistComponent } from './todolist.component';

describe('TodolistComponent', () => {
  let component: TodolistComponent;
  let fixture: ComponentFixture<TodolistComponent>;
  let taskService: jasmine.SpyObj<TaskService>;
  let tasks: Task[];

  beforeEach(async () => {
    tasks = [
      { id: 1, task: 'Primera' },
      { id: 2, task: 'Segunda' },
    ];
    taskService = jasmine.createSpyObj<TaskService>('TaskService', [
      'getTasks',
      'createTask',
      'updateTask',
      'deleteTask',
    ]);
    taskService.getTasks.and.returnValue(of(tasks));

    await TestBed.configureTestingModule({
      imports: [TodolistComponent],
      providers: [{ provide: TaskService, useValue: taskService }],
    }).compileComponents();

    fixture = TestBed.createComponent(TodolistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads tasks on init', () => {
    expect(taskService.getTasks).toHaveBeenCalled();
    expect(component.tasks).toEqual(tasks);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('only enables editing on the selected row', () => {
    component.startEdit(tasks[0]);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows[0].querySelector('input')).not.toBeNull();
    expect(rows[1].querySelector('input')).toBeNull();
    expect(rows[1].textContent).toContain('Segunda');
  });

  it('creates a trimmed task and clears the input', () => {
    taskService.createTask.and.returnValue(of({ id: 3, task: 'Nueva' }));
    component.newTask = '  Nueva  ';

    component.createTask();

    expect(taskService.createTask).toHaveBeenCalledWith({ task: 'Nueva' });
    expect(component.tasks.map((task) => task.task)).toContain('Nueva');
    expect(component.newTask).toBe('');
  });

  it('does not create an empty task', () => {
    component.newTask = '   ';

    component.createTask();

    expect(taskService.createTask).not.toHaveBeenCalled();
    expect(component.errorMessage).toBe('La tarea no puede estar vacía.');
  });

  it('saves the edited task without touching other rows', () => {
    taskService.updateTask.and.returnValue(of({ id: 1, task: 'Editada' }));
    component.startEdit(tasks[0]);
    component.editDraft = 'Editada';

    component.saveEdit(1);

    expect(taskService.updateTask).toHaveBeenCalledWith(1, { task: 'Editada' });
    expect(component.tasks[0].task).toBe('Editada');
    expect(component.tasks[1].task).toBe('Segunda');
    expect(component.editingTaskId).toBeNull();
  });

  it('cancels editing without saving', () => {
    component.startEdit(tasks[0]);
    component.editDraft = 'Descartada';

    component.cancelEdit();

    expect(component.editingTaskId).toBeNull();
    expect(component.tasks[0].task).toBe('Primera');
  });

  it('deletes the selected task', () => {
    taskService.deleteTask.and.returnValue(of(void 0));

    component.deleteTask(1);

    expect(taskService.deleteTask).toHaveBeenCalledWith(1);
    expect(component.tasks).toEqual([tasks[1]]);
  });

  it('shows an error message when loading fails', () => {
    taskService.getTasks.and.returnValue(throwError(() => new Error('boom')));

    component.loadTasks();

    expect(component.errorMessage).toBe('No se pudieron cargar las tareas.');
    expect(component.isLoading).toBeFalse();
  });
});
