package com.mustafa.demo1.task;

import com.mustafa.demo1.task.dto.CreateTaskReq;
import com.mustafa.demo1.task.dto.UpdateTaskReq;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService service;

    private String usernameFrom(Jwt jwt) {
        // Keycloak genelde preferred_username taşır
        String u = jwt.getClaimAsString("preferred_username");
        if (u == null) u = jwt.getSubject(); // fallback
        return u;
    }

    private boolean isAdmin(Jwt jwt) {
        Map<String, Object> realm = jwt.getClaim("realm_access");
        if (realm == null) return false;
        Object roles = realm.get("roles");
        if (roles instanceof Collection<?> rs) return rs.stream().anyMatch(r -> "ADMIN".equals(r.toString()));
        return false;
    }

    @GetMapping
    public List<Task> list(@AuthenticationPrincipal Jwt jwt,
                           @RequestParam(name = "all", defaultValue = "false") boolean all) {
        String actor = usernameFrom(jwt);
        boolean admin = isAdmin(jwt);
        return service.myTasks(actor, admin, all);
    }

    @PostMapping
    public Task create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateTaskReq req) {
        String actor = usernameFrom(jwt);
        boolean admin = isAdmin(jwt);
        return service.create(actor, admin, req);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> update(@AuthenticationPrincipal Jwt jwt,
                                       @PathVariable Long id,
                                       @RequestBody UpdateTaskReq req) {
        String actor = usernameFrom(jwt);
        boolean admin = isAdmin(jwt);
        return ResponseEntity.ok(service.update(actor, admin, id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        String actor = usernameFrom(jwt);
        boolean admin = isAdmin(jwt);
        service.delete(actor, admin, id);
        return ResponseEntity.noContent().build();
    }
}
