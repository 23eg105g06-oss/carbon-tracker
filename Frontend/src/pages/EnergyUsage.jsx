import React, { useState } from 'react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { Zap, Droplets, Flame } from 'lucide-react';
import { useCarbonData } from '../hooks/useCarbonData';

const EnergyUsage = () => {
  const { actions } = useCarbonData();

  const [electricity, setElectricity] = useState('');
  const [energySource, setEnergySource] = useState('grid');
  const [gas, setGas] = useState('');
  const [water, setWater] = useState('');

  const handleElectricity = () => {
    const value = Number(electricity);
    if (value > 0) {
      actions.addEntry({ kind: 'electricity', value, energySource });
      setElectricity('');
    }
  };

  const handleGas = () => {
    const value = Number(gas);
    if (value > 0) {
      actions.addEntry({ kind: 'gas', value });
      setGas('');
    }
  };

  const handleWater = () => {
    const value = Number(water);
    if (value > 0) {
      actions.addEntry({ kind: 'water', value });
      setWater('');
    }
  };

  return (
    <div className="animate-fade-in stagger-1">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Energy Usage</h1>
        <p>Log your home energy consumption to see its environmental impact.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        {/* Electricity Form */}
        <Card title="Electricity" icon={Zap} className="stagger-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              label="Monthly Usage (kWh)"
              type="number"
              placeholder="e.g. 350"
              min="0"
              value={electricity}
              onChange={(e) => setElectricity(e.target.value)}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-primary)' }}>Energy Source</label>
              <select
                value={energySource}
                onChange={(e) => setEnergySource(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontFamily: 'var(--font-family)',
                }}
              >
                <option value="grid">Standard Grid</option>
                <option value="renewable">100% Renewable</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
            <Button type="button" variant="primary" style={{ marginTop: '1rem' }} onClick={handleElectricity}>
              Log Electricity
            </Button>
          </div>
        </Card>

        {/* Natural Gas Form */}
        <Card title="Natural Gas / Heating" icon={Flame} className="stagger-3">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              label="Monthly Usage (Therms or kWh)"
              type="number"
              placeholder="e.g. 50"
              min="0"
              value={gas}
              onChange={(e) => setGas(e.target.value)}
            />
            <Button type="button" variant="warning" style={{ marginTop: '1rem' }} onClick={handleGas}>
              Log Gas Usage
            </Button>
          </div>
        </Card>

        {/* Water Form */}
        <Card title="Water Usage" icon={Droplets} className="stagger-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Water treatment and pumping uses significant energy. Tracking helps lower indirect carbon emissions.
            </p>
            <Input
              label="Monthly Usage (Gallons/Liters)"
              type="number"
              placeholder="e.g. 4000"
              min="0"
              value={water}
              onChange={(e) => setWater(e.target.value)}
            />
            <Button type="button" variant="info" style={{ marginTop: '0.5rem' }} onClick={handleWater}>
              Log Water
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EnergyUsage;
