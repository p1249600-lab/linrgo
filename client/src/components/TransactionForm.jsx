import React, { useState } from 'react';

const CATEGORIES = {
  income: ['薪資', '獎金', '投資', '其他收入'],
  expense: ['飲食', '交通', '購物', '娛樂', '醫療', '住房', '其他支出'],
};

const today = () => new Date().toISOString().split('T')[0];

export default function TransactionForm({ onAdd, onSuccess }) {
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(today());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(CATEGORIES[newType][0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setError('請輸入有效的金額（必須大於 0）');
      return;
    }

    setSubmitting(true);
    try {
      await onAdd({ type, category, amount: Number(amount), description, date });
      setSuccess(true);
      setAmount('');
      setDescription('');
      setDate(today());
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">✓ 記帳成功！</div>}

        <div className="form-group">
          <label className="form-label">類型</label>
          <div className="type-toggle">
            <button
              type="button"
              className={`type-btn income ${type === 'income' ? 'active' : ''}`}
              onClick={() => handleTypeChange('income')}
            >
              ＋ 收入
            </button>
            <button
              type="button"
              className={`type-btn expense ${type === 'expense' ? 'active' : ''}`}
              onClick={() => handleTypeChange('expense')}
            >
              － 支出
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="category">分類</label>
          <select
            id="category"
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES[type].map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="amount">金額（NT$）</label>
          <input
            id="amount"
            type="number"
            className="form-input"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">備註（選填）</label>
          <input
            id="description"
            type="text"
            className="form-input"
            placeholder="新增備註…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="date">日期</label>
          <input
            id="date"
            type="date"
            className="form-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? '記帳中…' : '確認記帳'}
        </button>
      </form>
    </div>
  );
}
