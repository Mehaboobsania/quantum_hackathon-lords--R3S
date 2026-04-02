import { motion, AnimatePresence } from 'framer-motion';
import type { Gate } from '@/lib/quantum';
import { FiBookOpen, FiInfo } from 'react-icons/fi';

interface CircuitExplanationProps {
  gates: Gate[];
  numQubits: number;
}

const gateExplanations: Record<string, { name: string; detail: string; effect: string }> = {
  H: {
    name: 'Hadamard Gate',
    detail: 'Creates an equal superposition of |0⟩ and |1⟩ states.',
    effect: 'The qubit enters a state where measuring gives 0 or 1 with 50% probability each.',
  },
  X: {
    name: 'Pauli-X Gate (NOT)',
    detail: 'Flips |0⟩ to |1⟩ and vice versa — the quantum equivalent of a classical NOT gate.',
    effect: 'The qubit\'s state is inverted.',
  },
  Z: {
    name: 'Pauli-Z Gate',
    detail: 'Applies a phase flip: |1⟩ becomes −|1⟩ while |0⟩ is unchanged.',
    effect: 'No change in measurement probabilities alone, but affects interference in later operations.',
  },
  CNOT: {
    name: 'Controlled-NOT Gate',
    detail: 'Flips the target qubit only when the control qubit is |1⟩. This is the primary entangling gate.',
    effect: 'Creates quantum entanglement between two qubits when combined with superposition.',
  },
};

function generateCircuitNarrative(gates: Gate[], numQubits: number): string {
  if (gates.length === 0) return 'Add gates to your circuit to see an explanation.';

  const steps: string[] = [];
  steps.push(`This circuit operates on ${numQubits} qubit${numQubits > 1 ? 's' : ''}, all starting in the |0⟩ state.`);

  // Detect common patterns
  const gateSequence = gates.map(g => g.gate).join(',');
  
  if (gateSequence === 'H' && numQubits === 1) {
    steps.push('A single Hadamard gate creates an equal superposition — a "quantum coin flip."');
  } else if (gateSequence === 'H,CNOT' && numQubits === 2) {
    steps.push('This is a Bell State circuit! The Hadamard creates superposition, then the CNOT entangles both qubits.');
    steps.push('The result is the maximally entangled state (|00⟩ + |11⟩)/√2 — measuring one qubit instantly determines the other.');
  } else if (gateSequence === 'H,CNOT,CNOT' && numQubits === 3) {
    steps.push('This creates a GHZ state — a 3-qubit entangled state where all qubits are correlated.');
  } else {
    gates.forEach((g, i) => {
      const info = gateExplanations[g.gate];
      if (g.gate === 'CNOT') {
        steps.push(`Step ${i + 1}: ${info.name} with control q${g.control} → target q${g.target}. ${info.detail}`);
      } else {
        steps.push(`Step ${i + 1}: ${info.name} on q${g.target}. ${info.detail}`);
      }
    });
  }

  // Check for entanglement
  const hasCNOT = gates.some(g => g.gate === 'CNOT');
  const hasH = gates.some(g => g.gate === 'H');
  if (hasCNOT && hasH && !['H,CNOT', 'H,CNOT,CNOT'].includes(gateSequence)) {
    steps.push('⚡ This circuit likely produces entanglement — qubits become quantum-correlated.');
  }

  return steps.join('\n\n');
}

const CircuitExplanation = ({ gates, numQubits }: CircuitExplanationProps) => {
  const narrative = generateCircuitNarrative(gates, numQubits);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <FiBookOpen className="text-accent text-lg" />
        <h2 className="font-display text-lg font-semibold text-foreground">Circuit Explanation</h2>
      </div>

      <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line mb-4">
        {narrative}
      </div>

      <AnimatePresence>
        {gates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 pt-4 border-t border-border/50"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <FiInfo className="text-primary text-sm" />
              <span className="text-xs font-display font-semibold text-primary">Gate Reference</span>
            </div>
            {[...new Set(gates.map(g => g.gate))].map((gateType) => {
              const info = gateExplanations[gateType];
              return (
                <div key={gateType} className="rounded-lg p-3 bg-muted/20 border border-border/30">
                  <span className="font-display text-xs font-bold text-foreground">{info.name}</span>
                  <p className="text-xs text-muted-foreground mt-1">{info.effect}</p>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CircuitExplanation;
