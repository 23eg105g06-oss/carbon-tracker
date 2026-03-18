import React, { useState } from 'react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { Apple, ShoppingBag, Trash2 } from 'lucide-react';
import { useCarbonData } from '../hooks/useCarbonData';

const Consumption = () => {
  const { actions } = useCarbonData();

  const [dietType, setDietType] = useState('average');
  const [dietDays, setDietDays] = useState('7');

  const [clothingItems, setClothingItems] = useState('');
  const [electronicsItems, setElectronicsItems] = useState('');

  const [recyclingLevel, setRecyclingLevel] = useState('none');

  const handleDietSubmit = () => {
    const days = Number(dietDays);
    if (days > 0) {
      actions.addEntry({ kind: 'diet', dietType, days });
      setDietDays('');
    }
  };

  const handleShoppingSubmit = () => {
    const clothing = Number(clothingItems);
    const electronics = Number(electronicsItems);
    if (clothing > 0 || electronics > 0) {
      actions.addEntry({ kind: 'shopping', clothingItems: clothing, electronicsItems: electronics });
      setClothingItems('');
      setElectronicsItems('');
    }
  };

  const handleRecyclingSubmit = () => {
    actions.addEntry({ kind: 'recycling', level: recyclingLevel });
  };

  return (
    <div className="animate-fade-in stagger-1">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Consumption & Waste</h1>
        <p>Log your food habits, shopping footprint, and recycling efforts.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        {/* Food Habits Form */}
        <Card title="Food Diet" icon={Apple} className="stagger-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-primary)' }}>Diet Type</label>
              <select
                value={dietType}
                onChange={(e) => setDietType(e.target.value)}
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
                <option value="meat-heavy">Meat Heavy</option>
                <option value="average">Average Omnivore</option>
                <option value="pescatarian">Pescatarian</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>
            <Input
              label="Days Tracked"
              type="number"
              placeholder="e.g. 7"
              min="1"
              value={dietDays}
              onChange={(e) => setDietDays(e.target.value)}
            />
            <Button type="button" variant="primary" style={{ marginTop: '1rem' }} onClick={handleDietSubmit}>
              Log Diet Impact
            </Button>
          </div>
        </Card>

        {/* Shopping and Goods */}
        <Card title="Shopping" icon={ShoppingBag} className="stagger-3">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              label="Clothing Items Purchased"
              type="number"
              placeholder="e.g. 2"
              min="0"
              value={clothingItems}
              onChange={(e) => setClothingItems(e.target.value)}
            />
            <Input
              label="Electronics Purchased"
              type="number"
              placeholder="e.g. 0"
              min="0"
              value={electronicsItems}
              onChange={(e) => setElectronicsItems(e.target.value)}
            />
            <Button type="button" variant="secondary" style={{ marginTop: '1rem' }} onClick={handleShoppingSubmit}>
              Log Shopping
            </Button>
          </div>
        </Card>

        {/* Waste & Recycling Form */}
        <Card title="Waste & Recycling" icon={Trash2} className="stagger-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-primary)' }}>Recycling Level</label>
              <select
                value={recyclingLevel}
                onChange={(e) => setRecyclingLevel(e.target.value)}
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
                <option value="none">No Recycling</option>
                <option value="some">Some (e.g. Cardboard & Plastic)</option>
                <option value="comprehensive">Comprehensive (All materials + Composting)</option>
              </select>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--success)', marginTop: '0.5rem' }}>
              Better recycling habits offset overall footprint emissions!
            </p>
            <Button type="button" variant="primary" style={{ marginTop: '0.5rem' }} onClick={handleRecyclingSubmit}>
              Update Recycling Status
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Consumption;
