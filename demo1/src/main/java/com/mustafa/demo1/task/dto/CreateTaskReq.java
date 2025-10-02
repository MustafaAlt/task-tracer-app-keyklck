package com.mustafa.demo1.task.dto;

import com.mustafa.demo1.task.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateTaskReq {
    @NotBlank
    private String title;
    private String description;
    private TaskStatus status;     // opsiyonel; null ise TODO
    private String dueDate;        // "YYYY-MM-DD" veya null
    private String assigneeUsername; // sadece ADMIN kullanır (opsiyonel)
}
