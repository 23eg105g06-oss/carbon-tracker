import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  applyRecyclingOffset,
  calculateBusEmissions,
  calculateCarEmissions,
  calculateDietEmissions,
  calculateElectricityEmissions,
  calculateFlightEmissions,
  calculateGasEmissions,
  calculateShoppingEmissions,
  calculateTrainEmissions,
  calculateWaterEmissions,
} from '../utils/emissions';

const DATA_PREFIX = 'ecotrack_data_';
const DEFAULT_GOAL_KG = 400;

function getMonthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString('default', { month: 'short', year: '2-digit' });
}

function loadData(username) {
  if (!username) return null;
  try {
    const raw = localStorage.getItem(`${DATA_PREFIX}${username}`);
    if (!raw) return { entries: { travel: [], energy: [], consumption: [] }, history: {} };

    const parsed = JSON.parse(raw);
    return {
      entries: {
        travel: parsed?.entries?.travel ?? [],
        energy: parsed?.entries?.energy ?? [],
        consumption: parsed?.entries?.consumption ?? [],
      },
      history: parsed?.history ?? {},
    };
  } catch {
    return { entries: { travel: [], energy: [], consumption: [] }, history: {} };
  }
}

function saveData(username, data) {
  if (!username) return;
  localStorage.setItem(`${DATA_PREFIX}${username}`, JSON.stringify(data));
}

function getEntryEmissions(entry) {
  switch (entry.kind) {
    case 'car':
      return calculateCarEmissions(entry.value, entry.vehicleType);
    case 'bus':
      return calculateBusEmissions(entry.value);
    case 'train':
      return calculateTrainEmissions(entry.value);
    case 'flight':
      return calculateFlightEmissions(entry.value, entry.flightType);
    case 'electricity':
      return calculateElectricityEmissions(entry.value, entry.energySource);
    case 'gas':
      return calculateGasEmissions(entry.value);
    case 'water':
      return calculateWaterEmissions(entry.value);
    case 'diet':
      return calculateDietEmissions(entry.dietType, entry.days);
    case 'shopping':
      return calculateShoppingEmissions(entry.clothingItems, entry.electronicsItems);
    case 'recycling':
      return 0; // handled as modifier in applyRecyclingOffset
    default:
      return 0;
  }
}

export function useCarbonData() {
  const { user } = useAuth();
  const [data, setData] = useState(() => {
    if (!user) return { entries: { travel: [], energy: [], consumption: [] }, history: {} };
    return loadData(user.username);
  });

  useEffect(() => {
    if (user) {
      setData(loadData(user.username));
    }
  }, [user]);

  const persist = useCallback(
    (next) => {
      setData((prev) => {
        const nextState = typeof next === 'function' ? next(prev) : next;
        if (user) saveData(user.username, nextState);
        return nextState;
      });
    },
    [user]
  );

  const addEntry = useCallback(
    (entry) => {
      persist((prev) => {
        const next = { ...prev };
        if (!next.entries) next.entries = { travel: [], energy: [], consumption: [] };
        const category = ['car', 'bus', 'train', 'flight'].includes(entry.kind)
          ? 'travel'
          : ['electricity', 'gas', 'water'].includes(entry.kind)
          ? 'energy'
          : 'consumption';

        next.entries = {
          ...next.entries,
          [category]: [...(next.entries[category] || []), { ...entry, date: new Date().toISOString() }],
        };

        // Update month history
        const monthKey = getMonthKey();
        const totalThisMonth = calculateTotals(next.entries).total;
        next.history = { ...(next.history || {}), [monthKey]: totalThisMonth };

        return next;
      });
    },
    [persist]
  );

  const calculateTotals = useCallback(
    (entries) => {
      const travel = (entries.travel || []).reduce((sum, entry) => sum + getEntryEmissions(entry), 0);
      const energy = (entries.energy || []).reduce((sum, entry) => sum + getEntryEmissions(entry), 0);
      const consumptionEntries = entries.consumption || [];

      const recyclingEntry = consumptionEntries
        .filter((e) => e.kind === 'recycling')
        .slice(-1)[0];

      const recyclingLevel = recyclingEntry?.level || 'none';
      const consumptionWithoutRecycling = consumptionEntries
        .filter((e) => e.kind !== 'recycling')
        .reduce((sum, entry) => sum + getEntryEmissions(entry), 0);

      const subtotal = travel + energy + consumptionWithoutRecycling;
      const total = applyRecyclingOffset(subtotal, recyclingLevel);

      return {
        travel,
        energy,
        consumption: consumptionWithoutRecycling,
        recyclingLevel,
        total,
      };
    },
    []
  );

  const summary = useMemo(() => {
    const totals = calculateTotals(data.entries || { travel: [], energy: [], consumption: [] });
    const goal = DEFAULT_GOAL_KG;
    const remaining = Math.max(0, goal - totals.total);
    const progress = goal > 0 ? Math.min(1, totals.total / goal) : 0;

    const monthKey = getMonthKey();
    const history = data.history || {};
    const months = [];

    // Build last 6 months in order
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setMonth(d.getMonth() - offset);
      const key = getMonthKey(d);
      months.push({
        key,
        label: formatMonthLabel(key),
        total: history[key] ?? 0,
      });
    }

    const trend = months.map((m) => ({ month: m.label, emissions: Math.round(m.total), goal }));

    const categoryData = [
      { name: 'Travel', value: Math.round(totals.travel), fill: 'var(--primary)' },
      { name: 'Energy', value: Math.round(totals.energy), fill: 'var(--secondary)' },
      { name: 'Consumption', value: Math.round(totals.consumption), fill: 'var(--warning)' },
    ];

    return {
      totals,
      goal,
      remaining,
      progress,
      trend,
      categoryData,
    };
  }, [calculateTotals, data.entries, data.history]);

  const actions = useMemo(
    () => ({
      addEntry,
      setGoal: (goal) => {
        // For now goal is constant. This fn is a placeholder.
        console.warn('Custom goal not supported yet', goal);
      },
    }),
    [addEntry]
  );

  return { data, summary, actions };
}
