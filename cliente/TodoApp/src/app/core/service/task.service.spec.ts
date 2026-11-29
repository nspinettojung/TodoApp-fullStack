import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.model';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiBaseUrl}/api/tasks`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads all tasks', () => {
    const tasks: Task[] = [{ id: 1, task: 'Comprar leche' }];
    let result: Task[] | undefined;

    service.getTasks().subscribe((tasksFromApi) => (result = tasksFromApi));

    const request = httpMock.expectOne(apiUrl);
    expect(request.request.method).toBe('GET');
    request.flush(tasks);
    expect(result).toEqual(tasks);
  });

  it('creates a task', () => {
    let created: Task | undefined;

    service.createTask({ task: 'Nueva' }).subscribe((task) => (created = task));

    const request = httpMock.expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ task: 'Nueva' });
    request.flush({ id: 2, task: 'Nueva' }, { status: 201, statusText: 'Created' });
    expect(created).toEqual({ id: 2, task: 'Nueva' });
  });

  it('updates a task', () => {
    service.updateTask(1, { task: 'Editada' }).subscribe();

    const request = httpMock.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ task: 'Editada' });
    request.flush({ id: 1, task: 'Editada' });
  });

  it('deletes a task', () => {
    let completed = false;

    service.deleteTask(1).subscribe(() => (completed = true));

    const request = httpMock.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
    expect(completed).toBeTrue();
  });
});
