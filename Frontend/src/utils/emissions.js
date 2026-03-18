// Simple emission factors (kg CO2e)
export const EMISSION_FACTORS = {
  car: {
    petrol: 0.192, // kg CO2e per km
    diesel: 0.171,
    hybrid: 0.12,
    electric: 0.05,
  },
  bus: 0.05,
  train: 0.04,
  flight: {
    short: 0.16, // per km
    medium: 0.14,
    long: 0.12,
  },
  electricity: {
    grid: 0.475, // per kWh
    renewable: 0.05,
    mixed: 0.26,
  },
  gas: 2.05, // per therm/kWh equivalent
  water: 0.0003, // per liter
  diet: {
    'meat-heavy': 7.0,
    average: 5.0,
    pescatarian: 4.0,
    vegetarian: 3.0,
    vegan: 2.0,
  },
  shopping: {
    clothing: 30,
    electronics: 150,
  },
  recyclingOffset: {
    none: 0,
    some: 0.05,
    comprehensive: 0.15,
  },
};

export function calculateCarEmissions(km, type = 'petrol') {
  if (!km || km <= 0) return 0;
  const factor = EMISSION_FACTORS.car[type] ?? EMISSION_FACTORS.car.petrol;
  return km * factor;
}

export function calculateBusEmissions(km) {
  return km > 0 ? km * EMISSION_FACTORS.bus : 0;
}

export function calculateTrainEmissions(km) {
  return km > 0 ? km * EMISSION_FACTORS.train : 0;
}

export function calculateFlightEmissions(km, type = 'short') {
  if (!km || km <= 0) return 0;
  const factor = EMISSION_FACTORS.flight[type] ?? EMISSION_FACTORS.flight.short;
  return km * factor;
}

export function calculateElectricityEmissions(kwh, source = 'grid') {
  if (!kwh || kwh <= 0) return 0;
  const factor = EMISSION_FACTORS.electricity[source] ?? EMISSION_FACTORS.electricity.grid;
  return kwh * factor;
}

export function calculateGasEmissions(amount) {
  return amount > 0 ? amount * EMISSION_FACTORS.gas : 0;
}

export function calculateWaterEmissions(liters) {
  return liters > 0 ? liters * EMISSION_FACTORS.water : 0;
}

export function calculateDietEmissions(type = 'average', days = 1) {
  const perDay = EMISSION_FACTORS.diet[type] ?? EMISSION_FACTORS.diet.average;
  return Math.max(0, days) * perDay;
}

export function calculateShoppingEmissions(clothingItems = 0, electronicsItems = 0) {
  const clothing = Math.max(0, clothingItems) * EMISSION_FACTORS.shopping.clothing;
  const electronics = Math.max(0, electronicsItems) * EMISSION_FACTORS.shopping.electronics;
  return clothing + electronics;
}

export function applyRecyclingOffset(totalEmissions, level = 'none') {
  const offset = EMISSION_FACTORS.recyclingOffset[level] ?? 0;
  return Math.max(0, totalEmissions * (1 - offset));
}
