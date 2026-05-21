import React, { useState } from 'react';

const CATEGORY_ICONS = {
  薪資: '💼',
  獎金: '🎁',
  投資: '📈',
  其他收入: '💵',
  飲食: '🍜',
  交通: '🚌',
  購物: '🛍️',
  娛樂: '🎮',
  醫療: '💊',
  住房: '🏠',
  其他支出: '📦',
};

const formatAmount = (amount) =>
  new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-');
  return `${year}/${month}/${day}`;
};

export default function TransactionList({ transactions, onDelete }) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const handleDelete = async (id) => {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await onDelete(id);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📒</div>
        <p>尚無記帳記錄</p>
        <p style={{ fontSize: '13px' }}>點選「記帳」頁面新增第一筆帳目</p>
      </div>
    );
  }

  return (
    <div>
      {deleteError && (
        <div className="alert alert-error" style={{ marginBottom: '12px' }}>
          {deleteError}
        </div>
      )}
      <div className="transaction-list">
        {transactions.map((tx) => (
          <div key={tx.id} className={`transaction-item ${tx.type}`}>
            <div className="tx-icon">
              {CATEGORY_ICONS[tx.category] || (tx.type === 'income' ? '💵' : '📦')}
            </div>
            <div className="tx-info">
              <div className="tx-top">
                <span className="tx-category">{tx.category}</span>
              </div>
              {tx.description && (
                <div className="tx-description">{tx.description}</div>
              )}
              <div className="tx-date">{formatDate(tx.date)}</div>
            </div>
            <div className="tx-right">
              <span className={`tx-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '-'}
                {formatAmount(tx.amount)}
              </span>
              <button
                className="btn-delete"
                onClick={() => handleDelete(tx.id)}
                disabled={deletingId === tx.id}
                title="刪除"
                aria-label="刪除此筆記錄"
              >
                {deletingId === tx.id ? '…' : '🗑️'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
