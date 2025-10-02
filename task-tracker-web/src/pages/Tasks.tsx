// src/pages/Tasks.tsx
import React, { useEffect, useMemo, useState } from "react";
import { TasksApi } from "../api/tasks";              // value
import type { Task, TaskStatus } from "../api/tasks"; // types
import { isAdmin, username } from "../auth/keycloak";

const nextStatus: Record<TaskStatus, TaskStatus> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "DONE",
  DONE: "TODO",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const admin = isAdmin();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignee, setAssignee] = useState("");

  const me = useMemo(() => username(), []);

  const load = async () => {
    setLoading(true);
    const data = await TasksApi.list(admin ? false : false);
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!title.trim()) return;
    await TasksApi.create({
      title,
      description,
      dueDate: dueDate || undefined,
      ...(admin && assignee ? { assigneeUsername: assignee } : {}),
    });
    setTitle(""); setDescription(""); setDueDate(""); setAssignee("");
    await load();
  };

  const cycle = async (t: Task) => {
    await TasksApi.update(t.id, { status: nextStatus[t.status] });
    await load();
  };

  const reassign = async (t: Task) => {
    const to = prompt("Kime atansın? (username)", t.ownerUsername);
    if (!to) return;
    await TasksApi.update(t.id, { assigneeUsername: to });
    await load();
  };

  const remove = async (t: Task) => {
    if (!confirm("Silinsin mi?")) return;
    await TasksApi.remove(t.id);
    await load();
  };

  return (
    <div className="container" style={{ maxWidth: 900, margin: "24px auto", fontFamily: "ui-sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Task Tracker</h2>
        <div>
          <span style={{ marginRight: 12 }}>👤 {me} {admin ? "(ADMIN)" : ""}</span>
          <button onClick={() => (window as any).keycloakLogout?.()} style={{ padding: "6px 10px" }}>
            Logout
          </button>
        </div>
      </header>

      {/* Create form */}
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, marginBottom: 18 }}>
        <h3>Yeni Görev</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input placeholder="Başlık" value={title} onChange={e => setTitle(e.target.value)} />
          <input placeholder="Bitiş tarihi (YYYY-MM-DD)" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <textarea placeholder="Açıklama" value={description} onChange={e => setDescription(e.target.value)} style={{ gridColumn: "1 / span 2" }} />
          {admin && (
            <input placeholder="Atanacak kullanıcı (username)" value={assignee} onChange={e => setAssignee(e.target.value)} />
          )}
          <div />
        </div>
        <button onClick={create} style={{ marginTop: 10, padding: "8px 12px" }}>Oluştur</button>
      </div>

      {/* List */}
      <h3>Görevlerim</h3>
      {loading ? <p>Yükleniyor…</p> : (
        <div style={{ display: "grid", gap: 10 }}>
          {tasks.map(t => (
            <div key={t.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>#{t.id} {t.title}</strong>
                  <div style={{ fontSize: 12, color: "#666" }}>
                    Owner: {t.ownerUsername} • Durum: {t.status} {t.dueDate ? `• Son: ${t.dueDate}` : ""}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => cycle(t)}>Durum → {nextStatus[t.status]}</button>
                  {admin && <button onClick={() => reassign(t)}>Yeniden Ata</button>}
                  <button onClick={() => remove(t)} style={{ color: "#b00" }}>Sil</button>
                </div>
              </div>
              {t.description && <p style={{ marginTop: 8 }}>{t.description}</p>}
            </div>
          ))}
          {!tasks.length && <p>Görev yok.</p>}
        </div>
      )}
    </div>
  );
}
