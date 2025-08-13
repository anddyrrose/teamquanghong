import { NextResponse } from 'next/server';
import { getAddress } from '@chopinframework/next';
import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'lib', 'seed.db');

async function getDB(): Promise<Database> {
  return open({ filename: DB_PATH, driver: sqlite3.Database });
}

// GET: Lấy danh sách chi tiêu của user
export async function GET(request: Request) {
  const db = await getDB();
  const address = await getAddress();
  await db.exec(`CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, type TEXT, amount REAL, note TEXT, created_at TEXT)`);
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const expenses = await db.all(`SELECT id, type, amount, note, created_at FROM expenses WHERE address = ? ORDER BY created_at DESC`, [address]);
  return NextResponse.json({ expenses });
}

// POST: Thêm một khoản chi tiêu mới
export async function POST(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, type TEXT, amount REAL, note TEXT, created_at TEXT)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { type, amount, note } = body;
  if (!type || (type !== 'income' && type !== 'expense')) return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  const now = new Date().toISOString();
  const result = await db.run(`INSERT INTO expenses (address, type, amount, note, created_at) VALUES (?, ?, ?, ?, ?)`, [address, type, amount, note || '', now]);
  return NextResponse.json({ success: true, id: result.lastID });
}

// PUT: Sửa khoản chi tiêu
export async function PUT(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, type TEXT, amount REAL, note TEXT, created_at TEXT)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { id, type, amount, note } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const expense = await db.get(`SELECT * FROM expenses WHERE id = ? AND address = ?`, [id, address]);
  if (!expense) return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
  if (type && (type === 'income' || type === 'expense')) {
    await db.run(`UPDATE expenses SET type = ? WHERE id = ?`, [type, id]);
  }
  if (typeof amount === 'number' && amount > 0) {
    await db.run(`UPDATE expenses SET amount = ? WHERE id = ?`, [amount, id]);
  }
  if (typeof note === 'string') {
    await db.run(`UPDATE expenses SET note = ? WHERE id = ?`, [note, id]);
  }
  return NextResponse.json({ success: true });
}

// DELETE: Xóa khoản chi tiêu
export async function DELETE(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, type TEXT, amount REAL, note TEXT, created_at TEXT)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { id } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await db.run(`DELETE FROM expenses WHERE id = ? AND address = ?`, [id, address]);
  return NextResponse.json({ success: true });
}
