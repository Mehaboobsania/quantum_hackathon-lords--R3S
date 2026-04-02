// Lightweight quantum circuit simulator using state vector simulation

export type GateType = 'H' | 'X' | 'Z' | 'CNOT';

export interface Gate {
  gate: GateType;
  target: number;
  control?: number;
}

export interface Circuit {
  qubits: number;
  gates: Gate[];
}

export interface SimulationResult {
  counts: Record<string, number>;
  probabilities: Record<string, number>;
  stateVector: { real: number; imag: number }[];
}

type Complex = [number, number]; // [real, imag]

const complexMul = (a: Complex, b: Complex): Complex => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];

const complexAdd = (a: Complex, b: Complex): Complex => [
  a[0] + b[0],
  a[1] + b[1],
];

const SQRT2_INV = 1 / Math.sqrt(2);

function applyGate(state: Complex[], numQubits: number, gate: Gate): Complex[] {
  const n = state.length;
  const newState: Complex[] = state.map((c) => [...c] as Complex);

  if (gate.gate === 'H') {
    const t = gate.target;
    const result: Complex[] = Array.from({ length: n }, () => [0, 0] as Complex);
    for (let i = 0; i < n; i++) {
      const bit = (i >> t) & 1;
      const flipped = i ^ (1 << t);
      if (bit === 0) {
        result[i] = complexAdd(result[i], [state[i][0] * SQRT2_INV, state[i][1] * SQRT2_INV]);
        result[flipped] = complexAdd(result[flipped], [state[i][0] * SQRT2_INV, state[i][1] * SQRT2_INV]);
      } else {
        result[i] = complexAdd(result[i], [-state[i][0] * SQRT2_INV, -state[i][1] * SQRT2_INV]);
        result[flipped] = complexAdd(result[flipped], [state[i][0] * SQRT2_INV, state[i][1] * SQRT2_INV]);
      }
    }
    return result;
  }

  if (gate.gate === 'X') {
    const t = gate.target;
    const result: Complex[] = Array.from({ length: n }, () => [0, 0] as Complex);
    for (let i = 0; i < n; i++) {
      const flipped = i ^ (1 << t);
      result[flipped] = [...state[i]];
    }
    return result;
  }

  if (gate.gate === 'Z') {
    const t = gate.target;
    const result: Complex[] = state.map((c) => [...c] as Complex);
    for (let i = 0; i < n; i++) {
      if ((i >> t) & 1) {
        result[i] = [-state[i][0], -state[i][1]];
      }
    }
    return result;
  }

  if (gate.gate === 'CNOT' && gate.control !== undefined) {
    const c = gate.control;
    const t = gate.target;
    const result: Complex[] = Array.from({ length: n }, () => [0, 0] as Complex);
    for (let i = 0; i < n; i++) {
      if ((i >> c) & 1) {
        const flipped = i ^ (1 << t);
        result[flipped] = [...state[i]];
      } else {
        result[i] = [...state[i]];
      }
    }
    return result;
  }

  return newState;
}

export function simulate(circuit: Circuit, shots = 1024): SimulationResult {
  const n = circuit.qubits;
  const dim = 1 << n;

  // Initialize |00...0>
  let state: Complex[] = Array.from({ length: dim }, (_, i) =>
    i === 0 ? [1, 0] as Complex : [0, 0] as Complex
  );

  // Apply gates
  for (const gate of circuit.gates) {
    state = applyGate(state, n, gate);
  }

  // Calculate probabilities
  const probabilities: Record<string, number> = {};
  const stateVector: { real: number; imag: number }[] = [];

  for (let i = 0; i < dim; i++) {
    const prob = state[i][0] ** 2 + state[i][1] ** 2;
    const label = i.toString(2).padStart(n, '0');
    probabilities[label] = prob;
    stateVector.push({ real: state[i][0], imag: state[i][1] });
  }

  // Sample counts
  const counts: Record<string, number> = {};
  for (let i = 0; i < dim; i++) {
    const label = i.toString(2).padStart(n, '0');
    counts[label] = 0;
  }

  for (let s = 0; s < shots; s++) {
    const r = Math.random();
    let cumulative = 0;
    for (let i = 0; i < dim; i++) {
      cumulative += probabilities[i.toString(2).padStart(n, '0')];
      if (r < cumulative) {
        counts[i.toString(2).padStart(n, '0')]++;
        break;
      }
    }
  }

  return { counts, probabilities, stateVector };
}

export interface ExampleCircuit {
  name: string;
  description: string;
  circuit: Circuit;
}

export const exampleCircuits: ExampleCircuit[] = [
  {
    name: 'Superposition',
    description: 'Apply Hadamard gate to create equal superposition of |0⟩ and |1⟩',
    circuit: { qubits: 1, gates: [{ gate: 'H', target: 0 }] },
  },
  {
    name: 'Bell State',
    description: 'Create an entangled Bell state (|00⟩ + |11⟩)/√2',
    circuit: {
      qubits: 2,
      gates: [
        { gate: 'H', target: 0 },
        { gate: 'CNOT', control: 0, target: 1 },
      ],
    },
  },
  {
    name: 'Quantum Coin Flip',
    description: 'Simulate a fair coin flip using quantum superposition',
    circuit: {
      qubits: 1,
      gates: [
        { gate: 'H', target: 0 },
      ],
    },
  },
  {
    name: 'GHZ State',
    description: 'Create a 3-qubit GHZ entangled state',
    circuit: {
      qubits: 3,
      gates: [
        { gate: 'H', target: 0 },
        { gate: 'CNOT', control: 0, target: 1 },
        { gate: 'CNOT', control: 0, target: 2 },
      ],
    },
  },
];
