package com.mustafa.demo1.task.dto;

import com.mustafa.demo1.task.TaskStatus;
import lombok.Data;

@Data
public class UpdateTaskReq {
    private String title;
    private String description;
    private TaskStatus status;
    private String dueDate;          // "YYYY-MM-DD" veya boş -> null
    private String assigneeUsername; // sadece ADMIN yeniden atar
}
