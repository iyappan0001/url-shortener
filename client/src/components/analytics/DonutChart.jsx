// components/analytics/DonutChart.jsx - Pie/donut chart for categorical breakdowns
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: '8px',
        padding: '0.5rem 0.75rem',
        fontSize: '0.8125rem',
      }}>
        <p style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{payload[0].name}</p>
        <p style={{ color: 'var(--text-secondary)' }}>{payload[0].value} visits</p>
      </div>
    );
  }
  return null;
};

const DonutChart = ({ data, label }) => {
  // data comes as [{_id: 'Chrome', count: 45}, ...]
  const chartData = (data || [])
    .filter(d => d._id && d._id !== 'Unknown')
    .map(d => ({ name: d._id, value: d.count }))
    .slice(0, 6);

  if (chartData.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default DonutChart;
