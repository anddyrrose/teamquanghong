"use client";
import { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";

type Expense = {
  id: number;
  type: "income" | "expense";
  amount: number;
  note: string;
  created_at: string;
};

export default function ExpensePage() {
  const { address, login, logout } = useAddress();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/expense");
      const data = await res.json();
      if (data.expenses) setExpenses(data.expenses);
      else setExpenses([]);
    } catch (e) {
      setError("Không thể tải dữ liệu");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (address) fetchExpenses();
    else setExpenses([]);
  }, [address]);

  const addExpense = async () => {
    if (!amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount: Number(amount), note }),
      });
      const data = await res.json();
      if (data.success) {
        setAmount("");
        setNote("");
        fetchExpenses();
      } else {
        setError(data.error || "Thêm thất bại");
      }
    } catch (e) {
      setError("Thêm thất bại");
    }
    setLoading(false);
  };

  const deleteExpense = async (id: number) => {
    setLoading(true);
    setError("");
    try {
      await fetch("/api/expense", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchExpenses();
    } catch (e) {
      setError("Xóa thất bại");
    }
    setLoading(false);
  };

  const total = expenses.reduce((sum, e) => e.type === "income" ? sum + e.amount : sum - e.amount, 0);

  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    logout();
  };

  return (
    <main style={{
      maxWidth: 700,
      margin: "3rem auto",
      padding: 32,
      background: "#18181b",
      borderRadius: 32,
      boxShadow: "0 8px 32px 0 #0008, 0 2px 8px #0004",
      color: "#f4f4f5",
      fontFamily: 'Segoe UI',
      minHeight: 600
    }}>
      <h1 style={{
        textAlign: "center",
        fontWeight: 900,
        fontSize: 38,
        marginBottom: 32,
        color: "#fbbf24",
        letterSpacing: 2,
        textShadow: "0 2px 8px #000a"
      }}>💸 Expense Tracker</h1>
      {!address ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            onClick={login}
            style={{
              background: "linear-gradient(90deg,#fbbf24,#f59e42)",
              color: "#18181b",
              border: "none",
              borderRadius: 50,
              padding: "16px 44px",
              fontWeight: 700,
              fontSize: 22,
              cursor: "pointer",
              boxShadow: "0 2px 12px #fbbf2422",
              transition: "background 0.2s"
            }}
            onMouseOver={e => (e.currentTarget.style.background = "#f59e42")}
            onMouseOut={e => (e.currentTarget.style.background = "linear-gradient(90deg,#fbbf24,#f59e42)")}
          >
            Đăng nhập với Chopin
          </button>
        </div>
      ) : (
        <>
          <div style={{
            marginBottom: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#27272a",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 1.5px 8px #0006"
          }}>
            <span style={{ color: "#fbbf24", fontWeight: 700, fontSize: 18 }}>
              <span style={{ color: "#a1a1aa" }}>Wallet:</span> {address.slice(0, 8)}...{address.slice(-6)}
            </span>
            <button
              style={{
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: 50,
                padding: "10px 28px",
                fontWeight: 700,
                fontSize: 16,
                cursor: "pointer",
                marginLeft: 8,
                transition: "background 0.2s"
              }}
              onClick={handleLogout}
              onMouseOver={e => (e.currentTarget.style.background = "#b91c1c")}
              onMouseOut={e => (e.currentTarget.style.background = "#ef4444")}
            >
              Đăng xuất
            </button>
          </div>
          <div style={{
            marginBottom: 28,
            display: "flex",
            gap: 12,
            alignItems: "center"
          }}>
            <select
              value={type}
              onChange={e => setType(e.target.value as "income" | "expense")}
              style={{
                padding: "14px 18px",
                border: "none",
                borderRadius: 50,
                fontSize: 18,
                background: type === "income" ? "#166534" : "#7f1d1d",
                color: "#fff",
                fontWeight: 700,
                outline: "none",
                boxShadow: "0 1px 4px #0006"
              }}
              disabled={loading}
            >
              <option value="expense">💸 Chi tiêu</option>
              <option value="income">💰 Thu nhập</option>
            </select>
            <input
              type="number"
              min="0"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Số tiền"
              style={{
                width: 140,
                padding: "14px 18px",
                border: "none",
                borderRadius: 50,
                fontSize: 18,
                outline: "none",
                background: "#27272a",
                color: "#fbbf24",
                fontWeight: 700,
                boxShadow: "0 1px 4px #0006"
              }}
              disabled={loading}
              onKeyDown={e => {
                if (e.key === "Enter") addExpense();
              }}
            />
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Ghi chú (tuỳ chọn)"
              style={{
                flex: 1,
                padding: "14px 18px",
                border: "none",
                borderRadius: 50,
                fontSize: 18,
                outline: "none",
                background: "#27272a",
                color: "#f4f4f5",
                fontWeight: 500,
                boxShadow: "0 1px 4px #0006"
              }}
              disabled={loading}
              onKeyDown={e => {
                if (e.key === "Enter") addExpense();
              }}
            />
            <button
              onClick={addExpense}
              disabled={loading || !amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0}
              style={{
                background: loading || !amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0 ? "#52525b" : "linear-gradient(90deg,#fbbf24,#f59e42)",
                color: loading || !amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0 ? "#a1a1aa" : "#18181b",
                border: "none",
                borderRadius: 50,
                padding: "14px 32px",
                fontWeight: 700,
                fontSize: 18,
                cursor: loading || !amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0 ? "not-allowed" : "pointer",
                boxShadow: "0 2px 12px #fbbf2422",
                transition: "background 0.2s"
              }}
              onMouseOver={e => {
                if (!loading && amount.trim() && !isNaN(Number(amount)) && Number(amount) > 0) e.currentTarget.style.background = "#f59e42";
              }}
              onMouseOut={e => {
                if (!loading && amount.trim() && !isNaN(Number(amount)) && Number(amount) > 0) e.currentTarget.style.background = "linear-gradient(90deg,#fbbf24,#f59e42)";
              }}
            >
              ➕ Thêm
            </button>
          </div>
          {error && <div style={{ color: "#ef4444", marginBottom: 14, textAlign: "center", fontWeight: 600 }}>{error}</div>}
          <div style={{
            marginBottom: 28,
            fontWeight: 900,
            fontSize: 28,
            color: total >= 0 ? "#22d3ee" : "#ef4444",
            textAlign: "center",
            textShadow: "0 2px 8px #000a"
          }}>
            Tổng số dư: {total.toLocaleString()} đ
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, background: "#23232b", borderRadius: 18, boxShadow: "0 1.5px 8px #0006" }}>
              <thead>
                <tr style={{ background: "#18181b" }}>
                  <th style={{ color: "#fbbf24", fontWeight: 700, fontSize: 16, padding: 12, borderTopLeftRadius: 18 }}>Loại</th>
                  <th style={{ color: "#fbbf24", fontWeight: 700, fontSize: 16, padding: 12 }}>Số tiền</th>
                  <th style={{ color: "#fbbf24", fontWeight: 700, fontSize: 16, padding: 12 }}>Ghi chú</th>
                  <th style={{ color: "#fbbf24", fontWeight: 700, fontSize: 16, padding: 12 }}>Thời gian</th>
                  <th style={{ color: "#fbbf24", fontWeight: 700, fontSize: 16, padding: 12, borderTopRightRadius: 18 }}>Xóa</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: "#a1a1aa", textAlign: "center", padding: 32, fontSize: 18 }}>
                      Chưa có khoản nào.
                    </td>
                  </tr>
                )}
                {expenses.map(exp => (
                  <tr key={exp.id} style={{ background: exp.type === "income" ? "#166534" : "#7f1d1d", color: "#fff", fontWeight: 600, fontSize: 16 }}>
                    <td style={{ textAlign: "center", padding: 10 }}>
                      {exp.type === "income" ? "💰 Thu nhập" : "💸 Chi tiêu"}
                    </td>
                    <td style={{ textAlign: "right", padding: 10, color: exp.type === "income" ? "#bbf7d0" : "#fecaca", fontWeight: 900, fontSize: 18 }}>
                      {exp.type === "income" ? "+" : "-"}{exp.amount.toLocaleString()} đ
                    </td>
                    <td style={{ padding: 10 }}>{exp.note}</td>
                    <td style={{ padding: 10, color: "#a1a1aa", fontSize: 14 }}>{new Date(exp.created_at).toLocaleString()}</td>
                    <td style={{ textAlign: "center", padding: 10 }}>
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        disabled={loading}
                        style={{
                          background: "#ef4444",
                          color: "#fff",
                          border: "none",
                          borderRadius: 50,
                          padding: "8px 18px",
                          fontWeight: 700,
                          fontSize: 16,
                          cursor: loading ? "not-allowed" : "pointer",
                          transition: "background 0.2s"
                        }}
                        onMouseOver={e => (e.currentTarget.style.background = "#b91c1c")}
                        onMouseOut={e => (e.currentTarget.style.background = "#ef4444")}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
