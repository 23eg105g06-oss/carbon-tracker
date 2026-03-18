import React from 'react';
import Card from '../components/Card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { useCarbonData } from '../hooks/useCarbonData';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ backgroundColor: 'var(--bg-glass-card)', border: '1px solid var(--border-light)', padding: '10px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
        <p className="label" style={{ fontWeight: 'bold', marginBottom: '5px' }}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color, margin: 0 }}>
            {entry.name}: {entry.value} kg
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { summary } = useCarbonData();
  const { totals, goal, remaining, progress, trend, categoryData } = summary;
  const [popupFact, setPopupFact] = React.useState('');

  const highestCategory = categoryData.reduce((best, val) => (val.value > best.value ? val : best), categoryData[0] || { name: 'N/A', value: 0 });
  const highestPercent = totals.total > 0 ? Math.round((highestCategory.value / totals.total) * 100) : 0;

  React.useEffect(() => {
    let timer = null;

    async function fetchFact() {
      try {
        const response = await fetch('/api/ai/facts');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length) {
            const random = data[Math.floor(Math.random() * data.length)];
            setPopupFact(random);
            setTimeout(() => setPopupFact(''), 8000);
          }
        }
      } catch (error) {
        console.error('Fact fetch failed', error);
      }
    }

    fetchFact();
    timer = setInterval(fetchFact, 30000);

    return () => {
      if (timer) clearInterval(timer);
    };
  }, []);

  return (
    <div className="animate-fade-in stagger-1">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Overview Dashboard</h1>
        <p>Monitor your total carbon footprint and track improvements.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <Card title="Total Emissions" subtitle="This Month" className="stagger-2">
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)' }}>{Math.round(totals.total)} kg CO₂</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--success)', marginTop: '0.5rem', fontWeight: '500' }}>
            {totals.total <= goal
              ? `Good work! ${Math.round(remaining)} kg remaining to reach your goal.`
              : `Over goal by ${Math.round(Math.abs(remaining))} kg`}
          </div>
        </Card>

        <Card title="Highest Impact" subtitle="Category" className="stagger-3">
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--warning)' }}>{highestCategory.name}</div>
          <div style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
            {Math.round(highestCategory.value)} kg CO₂ ({highestPercent}% of total)
          </div>
        </Card>

        <Card title="Target Progress" subtitle={`Monthly Goal: ${goal} kg`} className="stagger-4">
          <div style={{ width: '100%', backgroundColor: 'var(--bg-main)', height: '12px', borderRadius: '6px', overflow: 'hidden', marginTop: '1rem' }}>
            <div style={{ width: `${Math.min(1, progress) * 100}%`, backgroundColor: 'var(--warning)', height: '100%', borderRadius: '6px' }} />
          </div>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', textAlign: 'right', color: 'var(--text-secondary)' }}>
            {totals.total <= goal
              ? `${Math.round(remaining)} kg remaining`
              : `${Math.round(Math.abs(remaining))} kg over`}
          </p>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }} className="stagger-4">
        <Card title="Emissions Trend" subtitle="Performance vs Goal (last 6 months)">
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="emissions"
                  name="Actual Emissions"
                  stroke="var(--primary)"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorEmissions)"
                />
                <Area
                  type="monotone"
                  dataKey="goal"
                  name="Target Goal"
                  stroke="var(--secondary)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Emissions by Category" subtitle="Current Month">
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-light)" />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  width={80}
                  tick={{ fill: 'var(--text-secondary)' }}
                />
                <Tooltip cursor={{ fill: 'var(--bg-main)' }} content={<CustomTooltip />} />
                <Bar dataKey="value" name="Emissions (kg CO₂)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {popupFact && (
        <div style={{
          position: 'fixed',
          right: '1rem',
          bottom: '1rem',
          backgroundColor: 'var(--bg-glass-card)',
          color: 'var(--text-primary)',
          padding: '0.75rem 1rem',
          borderRadius: '0.75rem',
          boxShadow: '0 0 12px rgba(0,0,0,0.3)',
          zIndex: 9999,
          maxWidth: '320px',
          fontSize: '0.9rem',
        }}>
          {popupFact}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
