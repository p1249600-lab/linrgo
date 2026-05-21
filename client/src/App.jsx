import React, { useState, useEffect } from 'react';
import TransactionForm from './components/TransactionForm.jsx';
import TransactionList from './components/TransactionList.jsx';
import Summary from './components/Summary.jsx';

const TABS = [
  { key: 'form', label: '記帳' },
  { key: 'list', label: '明細' },
  { key: 'summary', label: '統計' },
];

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('form');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTransactions = async () => {
    try {
      setError(null);
      const res = await fetch('/api/transactions');
      if (!res.ok) throw new Error('無法載入資料');
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleAdd = async (formData) => {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || '新增失敗');
    }
    const newTx = await res.json();
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || '刪除失敗');
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <span className="header-icon">💰</span>
          <h1>記帳本</h1>
        </div>
      </header>

      <nav className="tab-nav">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content">
        {loading && (
          <div className="state-message">
            <div className="spinner"></div>
            <p>載入中…</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-message error">
            <p>⚠️ {error}</p>
            <button className="btn-primary" onClick={fetchTransactions}>
              重試
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {activeTab === 'form' && (
              <TransactionForm onAdd={handleAdd} onSuccess={() => setActiveTab('list')} />
            )}
            {activeTab === 'list' && (
              <TransactionList transactions={transactions} onDelete={handleDelete} />
            )}
            {activeTab === 'summary' && (
              <Summary transactions={transactions} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
