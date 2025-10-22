import { useEffect, useMemo, useState } from "react";
import "./App.css";

export default function App() {
  const [tasks, setTasks] = useState(() => {
    // carrega do localStorage ao iniciar
    try {
      const saved = localStorage.getItem("tasks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("todas"); // todas | abertas | concluidas

  // salva no localStorage sempre que tasks mudar
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    const newTask = {
      id: crypto.randomUUID(),
      title: value,
      done: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setText("");
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.done));
  }

  const filteredTasks = useMemo(() => {
    if (filter === "abertas") return tasks.filter((t) => !t.done);
    if (filter === "concluidas") return tasks.filter((t) => t.done);
    return tasks;
  }, [tasks, filter]);

  const total = tasks.length;
  const abertas = tasks.filter((t) => !t.done).length;
  const concluidas = total - abertas;

  return (
    <div className="App">
      <header className="App-header">
        <h1>To-Do List</h1>

        <form onSubmit={addTask} className="task-form">
          <input
            type="text"
            placeholder="Digite uma tarefa e pressione Enter…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="task-input"
          />
          <button className="add-btn" type="submit">
            Adicionar
          </button>
        </form>

        <div className="toolbar">
          <div className="filters">
            <button
              className={filter === "todas" ? "active" : ""}
              onClick={() => setFilter("todas")}
            >
              Todas
            </button>
            <button
              className={filter === "abertas" ? "active" : ""}
              onClick={() => setFilter("abertas")}
            >
              Abertas
            </button>
            <button
              className={filter === "concluidas" ? "active" : ""}
              onClick={() => setFilter("concluidas")}
            >
              Concluídas
            </button>
          </div>

          <div className="counters">
            <span>Total: {total}</span>
            <span>Abertas: {abertas}</span>
            <span>Concluídas: {concluidas}</span>
          </div>
        </div>

        <ul className="task-list">
          {filteredTasks.length === 0 && (
            <li className="empty">Nenhuma tarefa por aqui… ✨</li>
          )}

          {filteredTasks.map((t) => (
            <li key={t.id} className={`task ${t.done ? "done" : ""}`}>
              <label className="task-left">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggleTask(t.id)}
                />
                <span className="title">{t.title}</span>
              </label>
              <button className="remove-btn" onClick={() => removeTask(t.id)}>
                Remover
              </button>
            </li>
          ))}
        </ul>

        {concluidas > 0 && (
          <button className="clear-btn" onClick={clearCompleted}>
            Limpar concluídas
          </button>
        )}
      </header>
    </div>
  );
}
