import React, { useMemo } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { Award, Target, Star, Leaf, Recycle } from 'lucide-react';
import { useCarbonData } from '../hooks/useCarbonData';

const GoalsAndBadges = () => {
  const { data, summary } = useCarbonData();

  const totalEmissions = Math.round(summary.totals.total);
  const score = Math.max(0, 1000 - totalEmissions);

  const hasLoggedActivity = useMemo(
    () => {
      const entries = data.entries || { travel: [], energy: [], consumption: [] };
      return (
        (entries.travel?.length || 0) + (entries.energy?.length || 0) + (entries.consumption?.length || 0) > 0
      );
    },
    [data.entries]
  );

  const lowCarbonTraveler = useMemo(() => {
    const travelEntries = data.entries?.travel || [];
    return travelEntries.some((entry) => entry.kind === 'bus' || entry.kind === 'train' || (entry.kind === 'car' && entry.value <= 20));
  }, [data.entries]);

  const zeroWaste = useMemo(() => {
    const recycle = (data.entries?.consumption || []).find((e) => e.kind === 'recycling');
    return recycle?.level === 'comprehensive';
  }, [data.entries]);

  return (
    <div className="animate-fade-in stagger-1">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Goals & Achievements</h1>
        <p>Set sustainability goals and earn badges for your eco-friendly choices.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        {/* Active Goals */}
        <Card title="Active Goals" icon={Target} className="stagger-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="goal-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: '500' }}>Stay below {summary.goal} kg</span>
                <span style={{ color: 'var(--primary)' }}>{Math.round(Math.min(100, (totalEmissions / summary.goal) * 100))}% Complete</span>
              </div>
              <div style={{ width: '100%', backgroundColor: 'var(--bg-main)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, (totalEmissions / summary.goal) * 100)}%`, backgroundColor: 'var(--primary)', height: '100%', borderRadius: '4px' }} />
              </div>
            </div>

            <div className="goal-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: '500' }}>Reduce waste with recycling</span>
                <span style={{ color: 'var(--secondary)' }}>{zeroWaste ? 'Complete' : 'In progress'}</span>
              </div>
              <div style={{ width: '100%', backgroundColor: 'var(--bg-main)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: zeroWaste ? '100%' : '50%', backgroundColor: 'var(--secondary)', height: '100%', borderRadius: '4px' }} />
              </div>
            </div>

            <Button variant="outline" style={{ marginTop: '1rem', width: 'fit-content' }}>
              Set New Goal
            </Button>
          </div>
        </Card>

        {/* Current Score */}
        <Card title="Overall Sustainability Score" icon={Star} className="stagger-3">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
            <div style={{ fontSize: '4rem', fontWeight: '800', color: 'var(--primary)', lineHeight: '1' }}>
              {score}
            </div>
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
              {hasLoggedActivity
                ? 'Keep logging to improve your score!' 
                : 'Start tracking to see your progress.'}
            </p>
          </div>
        </Card>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }} className="stagger-4">Your Badges</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }} className="stagger-4">
        <Card style={{ alignItems: 'center', textAlign: 'center', padding: '2rem 1rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: hasLoggedActivity ? 'var(--primary-light)' : 'var(--bg-main)', color: hasLoggedActivity ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Leaf size={32} />
          </div>
          <h3 style={{ fontSize: '1.125rem' }}>Eco Starter</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {hasLoggedActivity ? 'Logged first activity' : 'Log your first entry to unlock'}
          </p>
        </Card>

        <Card style={{ alignItems: 'center', textAlign: 'center', padding: '2rem 1rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: lowCarbonTraveler ? 'rgba(14, 165, 233, 0.2)' : 'var(--bg-main)', color: lowCarbonTraveler ? 'var(--secondary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Award size={32} />
          </div>
          <h3 style={{ fontSize: '1.125rem' }}>Low Carbon Traveler</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {lowCarbonTraveler ? 'Used public transit or short trips' : 'Log public transit or short car trips'}
          </p>
        </Card>

        <Card style={{ alignItems: 'center', textAlign: 'center', padding: '2rem 1rem', opacity: zeroWaste ? 1 : 0.5 }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: zeroWaste ? 'var(--primary-light)' : 'var(--bg-main)', color: zeroWaste ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Recycle size={32} />
          </div>
          <h3 style={{ fontSize: '1.125rem' }}>Zero Waste</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {zeroWaste ? 'Recycling habits optimized' : 'Switch to comprehensive recycling'}
          </p>
        </Card>
      </div>
    </div>
  );
};

export default GoalsAndBadges;
