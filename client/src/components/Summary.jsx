import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = [
  '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4',
  '#dc2626', '#f97316', '#eab308', '#8b5cf6',
];

const formatAmount = (amount) =>
  new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div
        style={{
          background: 'white',
          border: '1px solid #d1fae5',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '13px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ fontWeight: 600 }}>{name}</div>
        <div style={{ color: '#dc2626', fontWeight: 700 }}>{formatAmount(value)}</div>
      </div>
    );
  }
  return null;
};

export default function Summary({ transactions }) {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Build expense breakdown by category
  const expenseByCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const hasExpenses = pieData.length > 0;

  return (
    <div>
      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-label">總收入</div>
          <div className="summary-value income">{formatAmount(totalIncome)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">總支出</div>
          <div className="summary-value expense">{formatAmount(totalExpense)}</div>
        </div>
        <div className="summary-card balance">
          <div className="summary-label">餘額</div>
          <div className={`summary-value ${balance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
            {formatAmount(balance)}
            {balance < 0 && ' (超支)'}
          </div>
        </div>
      </div>

      {/* Pie Chart */}
      {hasExpenses ? (
        <div className="chart-card">
          <div className="chart-title">支出分類明細</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="chart-legend">
            {pieData.map((entry, index) => {
              const pct = totalExpense > 0
                ? ((entry.value / totalExpense) * 100).toFixed(1)
                : '0.0';
              return (
                <div key={entry.name} className="legend-item">
                  <div className="legend-left">
                    <div
                      className="legend-dot"
                      style={{ background: COLORS[index % COLORS.length] }}
                    />
                    <span className="legend-name">{entry.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>{pct}%</span>
                    <span className="legend-value">{formatAmount(entry.value)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>尚無支出資料</p>
          <p style={{ fontSize: '13px' }}>新增支出記錄後即可查看統計圖表</p>
        </div>
      )}
    </div>
  );
}
