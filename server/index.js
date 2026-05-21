const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// GET /api/transactions - list all transactions ordered by date DESC
app.get('/api/transactions', (req, res) => {
  try {
    const transactions = db.prepare(
      'SELECT * FROM transactions ORDER BY date DESC, id DESC'
    ).all();
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '無法取得交易記錄' });
  }
});

// POST /api/transactions - create a new transaction
app.post('/api/transactions', (req, res) => {
  const { type, category, amount, description, date } = req.body;

  if (!type || !category || amount == null || !date) {
    return res.status(400).json({ error: '缺少必要欄位' });
  }

  if (type !== 'income' && type !== 'expense') {
    return res.status(400).json({ error: '類型必須為 income 或 expense' });
  }

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: '金額必須為正數' });
  }

  try {
    const stmt = db.prepare(
      'INSERT INTO transactions (type, category, amount, description, date) VALUES (?, ?, ?, ?, ?)'
    );
    const result = stmt.run(type, category, Number(amount), description || '', date);
    const newTransaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newTransaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '無法新增交易記錄' });
  }
});

// DELETE /api/transactions/:id - delete a transaction
app.delete('/api/transactions/:id', (req, res) => {
  const { id } = req.params;

  try {
    const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: '找不到該交易記錄' });
    }

    db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    res.json({ message: '已成功刪除', id: Number(id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '無法刪除交易記錄' });
  }
});

// GET /api/summary - returns totals and balance
app.get('/api/summary', (req, res) => {
  try {
    const incomeRow = db.prepare(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income'"
    ).get();
    const expenseRow = db.prepare(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense'"
    ).get();

    const totalIncome = incomeRow.total;
    const totalExpense = expenseRow.total;
    const balance = totalIncome - totalExpense;

    res.json({ totalIncome, totalExpense, balance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '無法計算摘要' });
  }
});

app.listen(PORT, () => {
  console.log(`記帳本伺服器已啟動，監聽埠 ${PORT}`);
});
