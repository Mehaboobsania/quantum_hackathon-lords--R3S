import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import GatePanel from '@/components/GatePanel';
import CircuitBuilder from '@/components/CircuitBuilder';
import ResultsChart from '@/components/ResultsChart';
import ExampleCircuits from '@/components/ExampleCircuits';
import CircuitOptimizer from '@/components/CircuitOptimizer';
import CircuitExplanation from '@/components/CircuitExplanation';
import { simulate } from '@/lib/quantum';
import type { Gate, GateType, Circuit, SimulationResult } from '@/lib/quantum';
import { FiPlay, FiTrash2 } from 'react-icons/fi';

const Index = () => {
  const [numQubits, setNumQubits] = useState(2);
  const [gates, setGates] = useState<Gate[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddGate = useCallback((gate: GateType, target: number, control?: number) => {
    setGates((prev) => [...prev, { gate, target, control }]);
    setResult(null);
  }, []);

  const handleRemoveGate = useCallback((index: number) => {
    setGates((prev) => prev.filter((_, i) => i !== index));
    setResult(null);
  }, []);

  const handleReorderGate = useCallback((fromIndex: number, toIndex: number) => {
    setGates((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setResult(null);
  }, []);

  const handleSetQubits = useCallback((n: number) => {
    setNumQubits(n);
    setGates([]);
    setResult(null);
  }, []);

  const handleLoadExample = useCallback((circuit: Circuit) => {
    setNumQubits(circuit.qubits);
    setGates([...circuit.gates]);
    setResult(null);
  }, []);

  const handleOptimize = useCallback((optimizedGates: Gate[]) => {
    setGates(optimizedGates);
    setResult(null);
  }, []);

  const handleRun = useCallback(() => {
    if (gates.length === 0) return;
    setIsLoading(true);
    setTimeout(() => {
      const res = simulate({ qubits: numQubits, gates }, 1024);
      setResult(res);
      setIsLoading(false);
    }, 800);
  }, [numQubits, gates]);

  const handleClear = useCallback(() => {
    setGates([]);
    setResult(null);
  }, []);

  return (
    <div className="min-h-screen bg-background grid-bg">
      <Header />

      <main className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3 space-y-6"
          >
            <GatePanel
              onAddGate={handleAddGate}
              numQubits={numQubits}
              onSetQubits={handleSetQubits}
            />
            <CircuitOptimizer gates={gates} onOptimize={handleOptimize} />
            <ExampleCircuits onLoad={handleLoadExample} />
          </motion.div>

          {/* Main area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-9 space-y-6"
          >
            <CircuitBuilder
              gates={gates}
              numQubits={numQubits}
              onRemoveGate={handleRemoveGate}
              onAddGate={handleAddGate}
              onReorderGate={handleReorderGate}
            />

            {/* Action buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleRun}
                disabled={gates.length === 0 || isLoading}
                className="run-button flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FiPlay />
                Run Simulation
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleClear}
                className="gate-btn flex items-center gap-2"
              >
                <FiTrash2 />
                Clear
              </motion.button>
            </div>

            <ResultsChart result={result} isLoading={isLoading} />

            <CircuitExplanation gates={gates} numQubits={numQubits} />
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Index;
