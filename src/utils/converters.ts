export type UnitCategory = 'length' | 'weight' | 'temperature' | 'storage';

export interface UnitOption {
  code: string;
  label: string;
  toBase?: number;
}

export const UNIT_OPTIONS: Record<UnitCategory, UnitOption[]> = {
  length: [
    { code: 'm', label: 'Meters (m)', toBase: 1 },
    { code: 'km', label: 'Kilometers (km)', toBase: 1000 },
    { code: 'cm', label: 'Centimeters (cm)', toBase: 0.01 },
    { code: 'mm', label: 'Millimeters (mm)', toBase: 0.001 },
    { code: 'mi', label: 'Miles (mi)', toBase: 1609.344 },
    { code: 'yd', label: 'Yards (yd)', toBase: 0.9144 },
    { code: 'ft', label: 'Feet (ft)', toBase: 0.3048 },
    { code: 'in', label: 'Inches (in)', toBase: 0.0254 },
  ],
  weight: [
    { code: 'kg', label: 'Kilograms (kg)', toBase: 1 },
    { code: 'g', label: 'Grams (g)', toBase: 0.001 },
    { code: 'mg', label: 'Milligrams (mg)', toBase: 0.000001 },
    { code: 'lb', label: 'Pounds (lb)', toBase: 0.45359237 },
    { code: 'oz', label: 'Ounces (oz)', toBase: 0.028349523125 },
    { code: 'st', label: 'Stone (st)', toBase: 6.35029318 },
  ],
  temperature: [
    { code: 'C', label: 'Celsius (°C)' },
    { code: 'F', label: 'Fahrenheit (°F)' },
    { code: 'K', label: 'Kelvin (K)' },
  ],
  storage: [
    { code: 'B', label: 'Bytes (B)', toBase: 1 },
    { code: 'KB', label: 'Kilobytes (KB)', toBase: 1024 },
    { code: 'MB', label: 'Megabytes (MB)', toBase: 1024 ** 2 },
    { code: 'GB', label: 'Gigabytes (GB)', toBase: 1024 ** 3 },
    { code: 'TB', label: 'Terabytes (TB)', toBase: 1024 ** 4 },
  ],
};

export function convertUnit(
  value: number,
  from: string,
  to: string,
  category: UnitCategory
): number {
  if (!Number.isFinite(value)) return NaN;
  if (from === to) return value;

  if (category === 'temperature') {
    let celsius = value;
    if (from === 'F') celsius = ((value - 32) * 5) / 9;
    else if (from === 'K') celsius = value - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * 9) / 5 + 32;
    return celsius + 273.15;
  }

  const list = UNIT_OPTIONS[category];
  const fromOpt = list.find((u) => u.code === from);
  const toOpt = list.find((u) => u.code === to);
  if (!fromOpt?.toBase || !toOpt?.toBase) return NaN;
  const baseValue = value * fromOpt.toBase;
  return baseValue / toOpt.toBase;
}

export interface BmiResult {
  bmi: number;
  category: 'Underweight' | 'Healthy weight' | 'Overweight' | 'Obese';
  colorClass: string;
  healthyRangeKg: [number, number];
}

export function calculateBmiMetric(heightCm: number, weightKg: number): BmiResult | null {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) {
    return null;
  }
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  let category: BmiResult['category'] = 'Healthy weight';
  let colorClass = 'text-success';
  if (bmi < 18.5) {
    category = 'Underweight';
    colorClass = 'text-warning';
  } else if (bmi < 25) {
    category = 'Healthy weight';
    colorClass = 'text-success';
  } else if (bmi < 30) {
    category = 'Overweight';
    colorClass = 'text-warning';
  } else {
    category = 'Obese';
    colorClass = 'text-danger';
  }
  return {
    bmi: Math.round(bmi * 10) / 10,
    category,
    colorClass,
    healthyRangeKg: [
      Math.round(18.5 * heightM * heightM * 10) / 10,
      Math.round(24.9 * heightM * heightM * 10) / 10,
    ],
  };
}

export function calculateBmiImperial(
  feet: number,
  inches: number,
  pounds: number
): BmiResult | null {
  const totalInches = feet * 12 + inches;
  if (!Number.isFinite(totalInches) || !Number.isFinite(pounds) || totalInches <= 0 || pounds <= 0) {
    return null;
  }
  const heightCm = totalInches * 2.54;
  const weightKg = pounds * 0.45359237;
  return calculateBmiMetric(heightCm, weightKg);
}
