import React, { useEffect, useMemo, useState } from 'react';
import { useCarbonData } from '../hooks/useCarbonData';

const AiAdvisor = () => {
  const { data, summary } = useCarbonData();
  const [travelKm, setTravelKm] = useState(0);
  const [electricityKwh, setElectricityKwh] = useState(0);
  const [foodType, setFoodType] = useState('average');
  const [wasteKg, setWasteKg] = useState(0);

  const [suggestions, setSuggestions] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [goalPlan, setGoalPlan] = useState(null);
  const [tip, setTip] = useState(null);
  const [simulation, setSimulation] = useState(null);
  const [score, setScore] = useState(null);
  const [reinforce, setReinforce] = useState(null);
  const [lesson, setLesson] = useState(null);

  const activityDataset = useMemo(() => {
    const items = [];
    ['travel', 'energy', 'consumption'].forEach((category) => {
      const entries = data.entries?.[category] ?? [];
      entries.forEach((entry) => {
        items.push({
          kind: entry.kind || category,
          value: entry.value || 0,
          subtype: entry.type || entry.vehicleType || entry.energySource || '',
          date: entry.date || new Date().toISOString(),
        });
      });
    });
    return items;
  }, [data.entries]);

  useEffect(() => {
    // prefill form values from current summary
    setTravelKm(Math.round(summary.totals.travel || 0));
    setElectricityKwh(Math.round(summary.totals.energy || 0));
    setWasteKg(0);
  }, [summary]);

  const fetchSuggestions = async () => {
    try {
      const response = await fetch('/api/ai/optimization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ travelKm, electricityKwh, foodType, wasteKg }),
      });
      if (response.ok) {
        const body = await response.json();
        setSuggestions(body);
      }
    } catch (err) {
      console.error('AI optimization fetch error', err);
    }
  };

  const fetchPatterns = async () => {
    try {
      const response = await fetch('/api/ai/patterns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userActivityData: activityDataset }),
      });
      if (response.ok) {
        const body = await response.json();
        setPatterns(body);
      }
    } catch (err) {
      console.error('AI patterns fetch error', err);
    }
  };

  const fetchGoals = async () => {
    try {
      const weeklyEmissions = Object.values(data.history ?? {}).slice(-4);
      const response = await fetch('/api/ai/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weeklyEmissions }),
      });
      if (response.ok) {
        const body = await response.json();
        setGoalPlan(body);
      }
    } catch (err) {
      console.error('AI goals fetch error', err);
    }
  };

  const fetchTip = async () => {
    try {
      const response = await fetch('/api/ai/tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ distance: travelKm, electricity: electricityKwh }),
      });
      if (response.ok) {
        const body = await response.json();
        setTip(body.tip);
      }
    } catch (err) {
      console.error('AI tip fetch error', err);
    }
  };

  const fetchSimulation = async () => {
    try {
      const response = await fetch('/api/ai/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentEmission: summary.totals.total, actions: ['cycling 3 days/week', 'reduce electricity by 20%', 'LED bulbs'] }),
      });
      if (response.ok) {
        const body = await response.json();
        setSimulation(body);
      }
    } catch (err) {
      console.error('AI simulate fetch error', err);
    }
  };

  const fetchScore = async () => {
    try {
      const pastMonthlyEmissions = Object.values(data.history ?? {}).slice(-3);
      const response = await fetch('/api/ai/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pastMonthlyEmissions }),
      });
      if (response.ok) {
        const body = await response.json();
        setScore(body);
      }
    } catch (err) {
      console.error('AI score fetch error', err);
    }
  };

  const fetchReinforce = async () => {
    try {
      const historyValues = Object.values(data.history ?? {});
      const previousWeek = historyValues[historyValues.length - 2] || 0;
      const currentWeek = historyValues[historyValues.length - 1] || 0;
      const response = await fetch('/api/ai/reinforce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ previousWeekEmission: previousWeek, currentWeekEmission: currentWeek }),
      });
      if (response.ok) {
        const body = await response.json();
        setReinforce(body);
      }
    } catch (err) {
      console.error('AI reinforcement fetch error', err);
    }
  };

  const fetchLesson = async () => {
    try {
      const response = await fetch('/api/ai/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: 'water conservation' }),
      });
      if (response.ok) {
        const body = await response.json();
        setLesson(body);
      }
    } catch (err) {
      console.error('AI lesson fetch error', err);
    }
  };

  useEffect(() => {
    fetchSuggestions();
    fetchPatterns();
    fetchGoals();
    fetchTip();
    fetchSimulation();
    fetchScore();
    fetchReinforce();
    fetchLesson();
  }, []);

  return (
    <div className="animate-fade-in stagger-1">
      <header style={{ marginBottom: '1rem' }}>
        <h1>AI Resource Optimization Advisor</h1>
        <p>Personalized sustainability recommendations based on your activity.</p>
      </header>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <div style={{ flex: '1 1 220px' }}>
          <label>Travel distance (km/day)</label>
          <input type="number" value={travelKm} onChange={(e) => setTravelKm(Number(e.target.value))} />
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label>Electricity usage (kWh/day)</label>
          <input type="number" value={electricityKwh} onChange={(e) => setElectricityKwh(Number(e.target.value))} />
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label>Food preference</label>
          <select value={foodType} onChange={(e) => setFoodType(e.target.value)}>
            <option value="average">Average</option>
            <option value="meat-heavy">Meat-heavy</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
          </select>
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label>Waste (kg/week)</label>
          <input type="number" value={wasteKg} onChange={(e) => setWasteKg(Number(e.target.value))} />
        </div>
      </div>

      <button onClick={fetchSuggestions} style={{ marginBottom: '1rem' }}>
        Refresh AI Suggestions
      </button>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Optimization Suggestions</h2>
        <table>
          <thead>
            <tr>
              <th>Activity</th>
              <th>Recommendation</th>
              <th>Reduction (kg)</th>
              <th>Difficulty</th>
            </tr>
          </thead>
          <tbody>
            {suggestions.map((s, idx) => (
              <tr key={idx}>
                <td>{s.activity}</td>
                <td>{s.recommendation}</td>
                <td>{s.expectedReductionKg}</td>
                <td>{s.difficulty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Behavioral Pattern Detection</h2>
        <button onClick={fetchPatterns}>Refresh Patterns</button>
        <ul>
          {patterns.map((p, idx) => (
            <li key={idx}><strong>{p.patternDetected}</strong>: {p.suggestedChange} ({p.estimatedReductionKg} kg)</li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>SMART Goal Planner</h2>
        {goalPlan?.plan ? (
          <table>
            <thead>
              <tr><th>Week</th><th>Target (kg)</th><th>Action</th></tr>
            </thead>
            <tbody>
              {goalPlan.plan.map((g, idx) => (
                <tr key={idx}>
                  <td>Week {g.week}</td>
                  <td>{g.targetKg}</td>
                  <td>{g.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (<p>No plan yet</p>)}
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Contextual Tip</h2>
        <p>{tip || 'Loading tip...'}</p>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Carbon Impact Simulator</h2>
        <p>Predicted monthly reduction: {simulation?.predictedMonthlyReductionKg ?? '—'} kg</p>
        <ul>{simulation?.notes?.map((n, i) => <li key={i}>{n}</li>)}</ul>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Sustainability Score Forecast</h2>
        <ul>{score?.monthlyPredictedScores?.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Eco Habit Reinforcement</h2>
        <p>{reinforce?.notification || 'No reinforcement message yet.'}</p>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Micro-Learning</h2>
        <p><strong>{lesson?.topic}</strong>: {lesson?.fact} (Read in ~{lesson?.durationSeconds}s)</p>
      </section>
    </div>
  );
};

export default AiAdvisor;
