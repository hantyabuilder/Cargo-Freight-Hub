import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

const DATA = [
  { region: 'North America', co2: 1240 },
  { region: 'Europe', co2: 1850 },
  { region: 'Asia Pacific', co2: 2100 },
  { region: 'Latin America', co2: 850 },
  { region: 'Middle East', co2: 1100 },
  { region: 'Africa', co2: 600 },
];

const getColor = (co2: number) => {
  if (co2 > 1800) return '#ef4444'; // Red for high emission
  if (co2 > 1200) return '#f59e0b'; // Amber for medium-high
  if (co2 > 800) return '#fbbf24'; // Yellow for medium
  return '#22c55e'; // Green for low
};

export const SustainabilityMap = () => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96">
      <h3 className="text-lg font-bold text-slate-900 mb-6">Global Sustainability Footprint (CO2e kg)</h3>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={DATA} layout="vertical" margin={{ left: 40 }}>
          <XAxis type="number" hide />
          <YAxis dataKey="region" type="category" width={100} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="co2" radius={[0, 4, 4, 0]}>
            {DATA.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.co2)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
