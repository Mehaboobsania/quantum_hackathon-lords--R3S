import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Gate } from '@/lib/quantum';
import { FiZap, FiCheck, FiAlertTriangle } from 'react-icons/fi';

interface CircuitOptimizerProps {
  gates: Gate[];
  onOptimize: (optimizedGates: Gate[]) => void;
}

interface OptimizationResult {
  optimizedGates: Gate[];
  removedCount: number;
  rules: string[];
}

function optimizeCircuit(gates: Gate[]): OptimizationResult {
  const rules: string[] = [];
  let optimized = [...gates];

  // Rule 1: Remove consecutive identical single-qubit gates (H·H = I, X·X = I, Z·Z = I)
  let changed = true;
  while (changed) {
    changed = false;
    const next: Gate[] = [];
    let i = 0;
    while (i < optimized.length) {
      if (
        i + 1 < optimized.length &&
        optimized[i].gate === optimized[i + 1].gate &&
        optimized[i].target === optimized[i + 1].target &&
        optimized[i].gate !== 'CNOT' &&
        optimized[i].control === undefined &&
        optimized[i + 1].control === undefined
      ) {
        rules.push(`Removed ${optimized[i].gate}·${optimized[i].gate} on q${optimized[i].target} (= Identity)`);
        i += 2;
        changed = true;
      } else {
        next.push(optimized[i]);
        i++;
      }
    }
    optimized = next;
  }

  // Rule 2: Remove consecutive identical CNOT gates
  changed = true;
  while (changed) {
    changed = false;
    const next: Gate[] = [];
    let i = 0;
    while (i < optimized.length) {
      if (
        i + 1 < optimized.length &&
        optimized[i].gate === 'CNOT' &&
        optimized[i + 1].gate === 'CNOT' &&
        optimized[i].target === optimized[i + 1].target &&
        optimized[i].control === optimized[i + 1].control
      ) {
        rules.push(`Removed CNOT·CNOT on q${optimized[i].control}→q${optimized[i].target} (= Identity)`);
        i += 2;
        changed = true;
      } else {
        next.push(optimized[i]);
        i++;
      }
    }
    optimized = next;
  }

  // Rule 3: H·Z·H = X (detect and simplify)
  changed = true;
  while (changed) {
    changed = false;
    const next: Gate[] = [];
    let i = 0;
    while (i < optimized.length) {
      if (
        i + 2 < optimized.length &&
        optimized[i].gate === 'H' &&
        optimized[i + 1].gate === 'Z' &&
        optimized[i + 2].gate === 'H' &&
        optimized[i].target === optimized[i + 1].target &&
        optimized[i + 1].target === optimized[i + 2].target
      ) {
        rules.push(`Simplified H·Z·H → X on q${optimized[i].target}`);
        next.push({ gate: 'X', target: optimized[i].target });
        i += 3;
        changed = true;
      } else {
        next.push(optimized[i]);
        i++;
      }
    }
    optimized = next;
  }

  // Rule 4: H·X·H = Z
  changed = true;
  while (changed) {
    changed = false;
    const next: Gate[] = [];
    let i = 0;
    while (i < optimized.length) {
      if (
        i + 2 < optimized.length &&
        optimized[i].gate === 'H' &&
        optimized[i + 1].gate === 'X' &&
        optimized[i + 2].gate === 'H' &&
        optimized[i].target === optimized[i + 1].target &&
        optimized[i + 1].target === optimized[i + 2].target
      ) {
        rules.push(`Simplified H·X·H → Z on q${optimized[i].target}`);
        next.push({ gate: 'Z', target: optimized[i].target });
        i += 3;
        changed = true;
      } else {
        next.push(optimized[i]);
        i++;
      }
    }
    optimized = next;
  }

  const removedCount = gates.length - optimized.length;

  if (removedCount === 0 && rules.length === 0) {
    rules.push('Circuit is already optimal — no simplifications found.');
  }

  return { optimizedGates: optimized, removedCount, rules };
}

const CircuitOptimizer = ({ gates, onOptimize }: CircuitOptimizerProps) => {
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleOptimize = useCallback(() => {
    if (gates.length === 0) return;
    setIsOptimizing(true);
    // Simulate processing time for visual effect
    setTimeout(() => {
      const res = optimizeCircuit(gates);
      setResult(res);
      setIsOptimizing(false);
    }, 600);
  }, [gates]);

  const handleApply = useCallback(() => {
    if (result) {
      onOptimize(result.optimizedGates);
      setResult(null);
    }
  }, [result, onOptimize]);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <FiZap className="text-neon-pink text-lg" />
        <h2 className="font-display text-lg font-semibold text-foreground">AI Optimizer</h2>
      </div>

      <p className="text-xs text-muted-foreground mb-4">
        Automatically simplify your circuit using quantum gate identities and optimization rules.
      </p>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleOptimize}
        disabled={gates.length === 0 || isOptimizing}
        className="w-full px-4 py-2.5 rounded-lg font-display font-semibold text-sm border border-neon-pink/30 bg-neon-pink/10 text-neon-pink hover:bg-neon-pink/20 hover:border-neon-pink/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isOptimizing ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-neon-pink/30 border-t-neon-pink rounded-full animate-spin" />
            Analyzing...
          </span>
        ) : (
          'Optimize Circuit'
        )}
      </motion.button>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-3"
          >
            {/* Summary */}
            <div className={`rounded-lg p-3 border ${result.removedCount > 0 ? 'border-accent/40 bg-accent/10' : 'border-border/50 bg-muted/20'}`}>
              <div className="flex items-center gap-2">
                {result.removedCount > 0 ? (
                  <FiCheck className="text-accent" />
                ) : (
                  <FiAlertTriangle className="text-muted-foreground" />
                )}
                <span className="font-display text-sm font-semibold text-foreground">
                  {result.removedCount > 0
                    ? `Removed ${result.removedCount} gate${result.removedCount > 1 ? 's' : ''} (${gates.length} → ${result.optimizedGates.length})`
                    : 'No optimizations available'}
                </span>
              </div>
            </div>

            {/* Rules applied */}
            <div className="space-y-1.5">
              {result.rules.map((rule, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="text-xs text-muted-foreground flex items-start gap-2"
                >
                  <span className="text-primary mt-0.5">▸</span>
                  {rule}
                </motion.div>
              ))}
            </div>

            {/* Apply button */}
            {result.removedCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleApply}
                className="run-button w-full flex items-center justify-center gap-2 text-sm py-2"
              >
                <FiCheck />
                Apply Optimization
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CircuitOptimizer;
