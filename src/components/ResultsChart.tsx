import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { SimulationResult } from '@/lib/quantum';

interface ResultsChartProps {
  result: SimulationResult | null;
  isLoading: boolean;
}

const COLORS = [
  'hsl(199, 89%, 48%)',
  'hsl(270, 60%, 55%)',
  'hsl(180, 80%, 50%)',
  'hsl(330, 80%, 60%)',
  'hsl(45, 90%, 55%)',
  'hsl(150, 60%, 50%)',
  'hsl(210, 70%, 60%)',
  'hsl(300, 50%, 55%)',
];

const ResultsChart = ({ result, isLoading }: ResultsChartProps) => {
  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-4">Results</h2>
        <div className="flex items-center justify-center py-16">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div className="absolute inset-0 w-16 h-16 border-4 border-secondary/20 border-b-secondary rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <span className="ml-4 text-muted-foreground font-display text-sm">Simulating...</span>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-4">Results</h2>
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-sm">Run a simulation to see results</p>
        </div>
      </div>
    );
  }

  const chartData = Object.entries(result.probabilities).map(([state, prob]) => ({
    state: `|${state}⟩`,
    probability: Math.round(prob * 10000) / 100,
    counts: result.counts[state],
  }));

  return (
    <div className="glass-card p-6">
      <h2 className="font-display text-lg font-semibold text-foreground mb-4">Results</h2>

      {/* Probability Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 font-display">Probability Distribution</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="state"
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12, fontFamily: 'Orbitron' }}
              axisLine={{ stroke: 'hsl(217, 33%, 25%)' }}
            />
            <YAxis
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }}
              axisLine={{ stroke: 'hsl(217, 33%, 25%)' }}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(217, 33%, 17%)',
                border: '1px solid hsl(217, 33%, 25%)',
                borderRadius: '8px',
                color: 'hsl(210, 40%, 96%)',
                fontFamily: 'Inter',
              }}
              formatter={(value: number) => [`${value}%`, 'Probability']}
            />
            <Bar dataKey="probability" radius={[4, 4, 0, 0]}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Measurement Counts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 font-display">Measurement Counts (1024 shots)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.entries(result.counts).map(([state, count], i) => (
            <div
              key={state}
              className="rounded-lg p-3 border border-border/50 bg-muted/30 text-center"
            >
              <div className="font-display text-lg font-bold" style={{ color: COLORS[i % COLORS.length] }}>
                {count}
              </div>
              <div className="text-xs text-muted-foreground font-display">|{state}⟩</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* State Vector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-6"
      >
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 font-display">State Vector Amplitudes</h3>
        <div className="flex flex-wrap gap-2">
          {result.stateVector.map((amp, i) => {
            const magnitude = Math.sqrt(amp.real ** 2 + amp.imag ** 2);
            const label = i.toString(2).padStart(Math.log2(result.stateVector.length), '0');
            return (
              <div key={i} className="flex flex-col items-center">
                <div
                  className="w-10 rounded-t-sm"
                  style={{
                    height: `${Math.max(magnitude * 60, 2)}px`,
                    backgroundColor: COLORS[i % COLORS.length],
                    opacity: 0.7 + magnitude * 0.3,
                  }}
                />
                <span className="text-xs text-muted-foreground font-display mt-1">|{label}⟩</span>
                <span className="text-xs text-muted-foreground">
                  {magnitude.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default ResultsChart;
