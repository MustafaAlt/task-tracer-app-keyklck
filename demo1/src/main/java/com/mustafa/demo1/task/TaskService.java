package com.mustafa.demo1.task;

import com.mustafa.demo1.task.dto.CreateTaskReq;
import com.mustafa.demo1.task.dto.UpdateTaskReq;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository repo;

    public List<Task> myTasks(String actor, boolean isAdmin, boolean listAll) {
        if (isAdmin && listAll) return repo.findAll();
        return repo.findByOwnerUsername(actor);
    }

    public Task create(String actor, boolean isAdmin, CreateTaskReq req) {
        String owner = actor;
        if (req.getAssigneeUsername() != null && !req.getAssigneeUsername().isBlank()) {
            if (!isAdmin) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sadece ADMIN atayabilir");
            owner = req.getAssigneeUsername();
        }

        Task t = Task.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .status(req.getStatus() == null ? TaskStatus.TODO : req.getStatus())
                .dueDate(parseDate(req.getDueDate()))
                .ownerUsername(owner)
                .build();

        return repo.save(t);
    }

    public Task update(String actor, boolean isAdmin, Long id, UpdateTaskReq req) {
        Task t = isAdmin
                ? repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND))
                : repo.findByIdAndOwnerUsername(id, actor).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (req.getTitle() != null) t.setTitle(req.getTitle());
        if (req.getDescription() != null) t.setDescription(req.getDescription());
        if (req.getStatus() != null) t.setStatus(req.getStatus());
        if (req.getDueDate() != null) t.setDueDate(req.getDueDate().isBlank() ? null : parseDate(req.getDueDate()));

        if (req.getAssigneeUsername() != null && !req.getAssigneeUsername().isBlank()) {
            if (!isAdmin) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sadece ADMIN yeniden atar");
            t.setOwnerUsername(req.getAssigneeUsername());
        }

        return repo.save(t);
    }

    public void delete(String actor, boolean isAdmin, Long id) {
        Task t = isAdmin
                ? repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND))
                : repo.findByIdAndOwnerUsername(id, actor).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        repo.delete(t);
    }

    private LocalDate parseDate(String s) {
        return (s == null || s.isBlank()) ? null : LocalDate.parse(s);
    }
}
