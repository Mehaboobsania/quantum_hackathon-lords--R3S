import { motion } from 'framer-motion';
import type { GateType } from '@/lib/quantum';
import { FiMove } from 'react-icons/fi';

interface GatePanelProps {
  onAddGate: (gate: GateType, target: number, control?: number) => void;
  numQubits: number;
  onSetQubits: (n: number) => void;
}

const gates: { type: GateType; label: string; description: string; variant: string }[] = [
  { type: 'H', label: 'H', description: 'Hadamard — Superposition', variant: 'gate-btn' },
  { type: 'X', label: 'X', description: 'Pauli-X — Bit flip', variant: 'gate-btn-secondary' },
  { type: 'Z', label: 'Z', description: 'Pauli-Z — Phase flip', variant: 'gate-btn-accent' },
  { type: 'CNOT', label: 'CNOT', description: 'Controlled NOT — Entanglement', variant: 'gate-btn-secondary' },
];

const GatePanel = ({ onAddGate, numQubits, onSetQubits }: GatePanelProps) => {
  const handleDragStart = (e: React.DragEvent, gateType: GateType, target: number, control?: number) => {
    e.dataTransfer.setData('application/quantum-gate', JSON.stringify({ gate: gateType, target, control }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-foreground">Quantum Gates</h2>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <FiMove className="text-primary" /> Drag to circuit
        </span>
      </div>

      <div className="mb-5">
        <label className="text-sm text-muted-foreground mb-2 block">Qubits: {numQubits}</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              onClick={() => onSetQubits(n)}
              className={`gate-btn text-xs px-3 py-1.5 ${numQubits === n ? 'border-primary bg-primary/20' : ''}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {gates.map((g) => {
          if (g.type === 'CNOT' && numQubits < 2) return null;
          return (
            <motion.div key={g.type} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">{g.description}</p>
                {g.type === 'CNOT' ? (
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: numQubits }, (_, c) =>
                      Array.from({ length: numQubits }, (_, t) => {
                        if (c === t) return null;
                        return (
                          <button
                            key={`${c}-${t}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, 'CNOT', t, c)}
                            onClick={() => onAddGate('CNOT', t, c)}
                            className={`${g.variant} text-xs cursor-grab active:cursor-grabbing`}
                          >
                            CNOT q{c}→q{t}
                          </button>
                        );
                      })
                    )}
                  </div>
                ) : (
                  <div className="flex gap-1.5">
                    {Array.from({ length: numQubits }, (_, i) => (
                      <button
                        key={i}
                        draggable
                        onDragStart={(e) => handleDragStart(e, g.type, i)}
                        onClick={() => onAddGate(g.type, i)}
                        className={`${g.variant} cursor-grab active:cursor-grabbing`}
                      >
                        {g.label} q{i}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default GatePanel;
