// Đã chuyển sang Expense Tracker. File này không còn sử dụng.

"use client";
import { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";


type Todo = {
  id: number;
  content: string;
  done: number;
};

export default function TodoPage() {
  const { address, login, logout } = useAddress();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTodos = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/todo");
      const data = await res.json();
      if (data.todos) setTodos(data.todos);
      else setTodos([]);
    } catch (e) {
      setError("Không thể tải danh sách");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (address) fetchTodos();
    else setTodos([]);
  }, [address]);

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/todo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newTodo }),
      });
      const data = await res.json();
      if (data.success) {
        setNewTodo("");
        fetchTodos();
      } else {
        setError(data.error || "Thêm thất bại");
      }
    } catch (e) {
      setError("Thêm thất bại");
    }
    setLoading(false);
  };

  const toggleDone = async (id: number, done: number) => {
    setLoading(true);
    setError("");
    try {
      await fetch("/api/todo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done: !done }),
      });
      fetchTodos();
    } catch (e) {
      setError("Cập nhật thất bại");
    }
    setLoading(false);
  };

  const deleteTodo = async (id: number) => {
    setLoading(true);
    setError("");
    try {
      await fetch("/api/todo", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchTodos();
    } catch (e) {
      setError("Xóa thất bại");
    }
    setLoading(false);
  };

  // Đảm bảo logout là hàm nhận event
  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    logout();
  };

  return (
    <main style={{
      maxWidth: 480,
      margin: "3rem auto",
      padding: 24,
      background: "#f8fafc",
      borderRadius: 18,
      boxShadow: "0 4px 24px 0 #0001, 0 1.5px 4px #0001"
    }}>
      <h1 style={{
        textAlign: "center",
        fontWeight: 700,
        fontSize: 32,
        marginBottom: 24,
        color: "#2563eb",
        letterSpacing: 1
      }}>Todo List dApp</h1>
      {!address ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            onClick={login}
            style={{
              background: "linear-gradient(90deg,#2563eb,#60a5fa)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "12px 32px",
              fontWeight: 600,
              fontSize: 18,
              cursor: "pointer",
              boxShadow: "0 2px 8px #2563eb22",
              transition: "background 0.2s"
            }}
            onMouseOver={e => (e.currentTarget.style.background = "#1d4ed8")}
            onMouseOut={e => (e.currentTarget.style.background = "linear-gradient(90deg,#2563eb,#60a5fa)")}
          >
            Đăng nhập với Chopin
          </button>
        </div>
      ) : (
        <>
          <div style={{
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#e0e7ef",
            borderRadius: 8,
            padding: "10px 16px"
          }}>
            <span style={{ color: "#475569", fontWeight: 500 }}>
              <span style={{ color: "#64748b" }}>Wallet:</span> {address.slice(0, 8)}...{address.slice(-6)}
            </span>
            <button
              style={{
                background: "#f87171",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "6px 18px",
                fontWeight: 500,
                cursor: "pointer",
                marginLeft: 8,
                transition: "background 0.2s"
              }}
              onClick={handleLogout}
              onMouseOver={e => (e.currentTarget.style.background = "#dc2626")}
              onMouseOut={e => (e.currentTarget.style.background = "#f87171")}
            >
              Đăng xuất
            </button>
          </div>
          <div style={{
            marginBottom: 20,
            display: "flex",
            gap: 8
          }}>
            <input
              type="text"
              value={newTodo}
              onChange={e => setNewTodo(e.target.value)}
              placeholder="Nhập việc cần làm..."
              style={{
                flex: 1,
                padding: "10px 14px",
                border: "1.5px solid #cbd5e1",
                borderRadius: 7,
                fontSize: 16,
                outline: "none",
                background: "#fff",
                boxShadow: "0 1px 2px #0001"
              }}
              disabled={loading}
              onKeyDown={e => {
                if (e.key === "Enter") addTodo();
              }}
            />
            <button
              onClick={addTodo}
              disabled={loading || !newTodo.trim()}
              style={{
                background: loading || !newTodo.trim() ? "#cbd5e1" : "linear-gradient(90deg,#22d3ee,#2563eb)",
                color: loading || !newTodo.trim() ? "#64748b" : "#fff",
                border: "none",
                borderRadius: 7,
                padding: "10px 22px",
                fontWeight: 600,
                fontSize: 16,
                cursor: loading || !newTodo.trim() ? "not-allowed" : "pointer",
                boxShadow: "0 2px 8px #2563eb22",
                transition: "background 0.2s"
              }}
              onMouseOver={e => {
                if (!loading && newTodo.trim()) e.currentTarget.style.background = "#2563eb";
              }}
              onMouseOut={e => {
                if (!loading && newTodo.trim()) e.currentTarget.style.background = "linear-gradient(90deg,#22d3ee,#2563eb)";
              }}
            >
              Thêm
            </button>
          </div>
          {error && <div style={{ color: "#dc2626", marginBottom: 10, textAlign: "center" }}>{error}</div>}
          <ul style={{ padding: 0, listStyle: "none", margin: 0 }}>
            {todos.length === 0 && (
              <li style={{ color: "#64748b", textAlign: "center", marginTop: 32, fontSize: 18 }}>
                Không có công việc nào.
              </li>
            )}
            {todos.map(todo => (
              <li
                key={todo.id}
                style={{
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  background: "#fff",
                  borderRadius: 8,
                  boxShadow: "0 1.5px 6px #0001",
                  padding: "10px 14px",
                  transition: "box-shadow 0.2s",
                  border: todo.done ? "1.5px solid #22d3ee" : "1.5px solid #e5e7eb"
                }}
              >
                <input
                  type="checkbox"
                  checked={!!todo.done}
                  onChange={() => toggleDone(todo.id, todo.done)}
                  style={{
                    marginRight: 12,
                    width: 20,
                    height: 20,
                    accentColor: "#2563eb",
                    cursor: "pointer"
                  }}
                  disabled={loading}
                />
                <span
                  style={{
                    textDecoration: todo.done ? "line-through" : "none",
                    color: todo.done ? "#64748b" : "#22223b",
                    fontSize: 17,
                    flex: 1,
                    transition: "color 0.2s"
                  }}
                >
                  {todo.content}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  disabled={loading}
                  style={{
                    marginLeft: 10,
                    background: "#f87171",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "6px 16px",
                    fontWeight: 500,
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "background 0.2s"
                  }}
                  onMouseOver={e => (e.currentTarget.style.background = "#dc2626")}
                  onMouseOut={e => (e.currentTarget.style.background = "#f87171")}
                >
                  Xóa
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
