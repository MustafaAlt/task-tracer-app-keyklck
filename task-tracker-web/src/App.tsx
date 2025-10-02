// src/App.tsx
import { Routes, Route, Navigate } from "react-router-dom";
import TasksPage from "./pages/Tasks";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<TasksPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
