import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Gate, GateType } from '@/lib/quantum';
import { FiX } from 'react-icons/fi';

interface CircuitBuilderProps {
  gates: Gate[];
  numQubits: number;
  onRemoveGate: (index: number) => void;
  onAddGate: (gate: GateType, target: number, control?: number) => void;
  onReorderGate: (fromIndex: number, toIndex: number) => void;
}

const gateColor: Record<string, string> = {
  H: 'border-primary bg-primary/20 text-primary',
  X: 'border-secondary bg-secondary/20 text-secondary',
  Z: 'border-accent bg-accent/20 text-accent',
  CNOT: 'border-secondary bg-secondary/20 text-secondary',
};

const CircuitBuilder = ({ gates, numQubits, onRemoveGate, onAddGate, onReorderGate }: CircuitBuilderProps) => {
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const totalCols = gates.length;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleWireDrop = useCallback((e: React.DragEvent, qubit: number) => {
    e.preventDefault();
    setDropTarget(null);
    const data = e.dataTransfer.getData('application/quantum-gate');
    if (data) {
      try {
        const gateData = JSON.parse(data);
        onAddGate(gateData.gate as GateType, gateData.target, gateData.control);
      } catch { /* ignore */ }
    }
  }, [onAddGate]);

  const handleWireDragEnter = useCallback((qubit: number) => {
    setDropTarget(qubit);
  }, []);

  const handleWireDragLeave = useCallback(() => {
    setDropTarget(null);
  }, []);

  // Internal reorder drag
  const handleGateDragStart = useCallback((e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.setData('application/circuit-reorder', String(index));
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleGateDrop = useCallback((e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const fromStr = e.dataTransfer.getData('application/circuit-reorder');
    if (fromStr !== '') {
      const fromIndex = parseInt(fromStr, 10);
      if (fromIndex !== toIndex) {
        onReorderGate(fromIndex, toIndex);
      }
    }
    setDragIndex(null);
  }, [onReorderGate]);

  return (
    <div
      className="glass-card p-6"
      onDragOver={handleDragOver}
    >
      <h2 className="font-display text-lg font-semibold text-foreground mb-4">Circuit</h2>

      {gates.length === 0 ? (
        <div
          className={`text-center py-12 border-2 border-dashed rounded-lg transition-colors ${
            dropTarget !== null ? 'border-primary/60 bg-primary/5' : 'border-border/30 text-muted-foreground'
          }`}
          onDragOver={handleDragOver}
          onDrop={(e) => handleWireDrop(e, 0)}
          onDragEnter={() => handleWireDragEnter(0)}
          onDragLeave={handleWireDragLeave}
        >
          <p className="text-sm">Drag gates here or click to add them</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-fit">
            {Array.from({ length: numQubits }, (_, qubit) => (
              <div
                key={qubit}
                className={`flex items-center gap-0 mb-3 rounded-lg py-1 transition-colors ${
                  dropTarget === qubit ? 'bg-primary/5' : ''
                }`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleWireDrop(e, qubit)}
                onDragEnter={() => handleWireDragEnter(qubit)}
                onDragLeave={handleWireDragLeave}
              >
                <span className="text-xs text-muted-foreground font-display w-10 shrink-0">
                  q{qubit}
                </span>
                <div className="flex items-center relative">
                  {/* Wire */}
                  <div
                    className="circuit-wire absolute top-1/2 left-0"
                    style={{ width: `${Math.max(totalCols * 72, 100)}px` }}
                  />
                  {/* Gates on this wire */}
                  <AnimatePresence>
                    {gates.map((g, idx) => {
                      const isTarget = g.target === qubit;
                      const isControl = g.gate === 'CNOT' && g.control === qubit;
                      if (!isTarget && !isControl) {
                        return (
                          <div key={idx} className="w-16 h-10 shrink-0 relative z-10 mx-1" />
                        );
                      }
                      if (isControl) {
                        return (
                          <div key={idx} className="w-16 h-10 shrink-0 flex items-center justify-center relative z-10 mx-1">
                            <div className="w-3 h-3 rounded-full bg-secondary border border-secondary" />
                          </div>
                        );
                      }
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0 }}
                          draggable
                          onDragStart={(e) => handleGateDragStart(e as unknown as React.DragEvent, idx)}
                          onDragOver={(e) => { (e as unknown as React.DragEvent).preventDefault(); }}
                          onDrop={(e) => handleGateDrop(e as unknown as React.DragEvent, idx)}
                          className={`w-16 h-10 shrink-0 flex items-center justify-center relative z-10 mx-1 rounded-md border font-display text-xs font-bold cursor-grab active:cursor-grabbing ${gateColor[g.gate]} ${
                            dragIndex === idx ? 'opacity-40' : ''
                          }`}
                          title="Drag to reorder · Click ✕ to remove"
                        >
                          {g.gate}
                          <button
                            onClick={(e) => { e.stopPropagation(); onRemoveGate(idx); }}
                            className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full w-4 h-4 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                          >
                            <FiX className="w-2.5 h-2.5" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {gates.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1">
          {gates.map((g, i) => (
            <span key={i} className="text-xs text-muted-foreground">
              {g.gate}{g.control !== undefined ? `(q${g.control}→q${g.target})` : `(q${g.target})`}
              {i < gates.length - 1 ? ' →' : ''}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default CircuitBuilder;
