import { motion } from 'framer-motion';
import { exampleCircuits } from '@/lib/quantum';
import type { Circuit } from '@/lib/quantum';
import { FiZap } from 'react-icons/fi';

interface ExampleCircuitsProps {
  onLoad: (circuit: Circuit) => void;
}

const ExampleCircuits = ({ onLoad }: ExampleCircuitsProps) => {
  return (
    <div className="glass-card p-6">
      <h2 className="font-display text-lg font-semibold text-foreground mb-4">Example Circuits</h2>
      <div className="space-y-2">
        {exampleCircuits.map((ex, i) => (
          <motion.button
            key={i}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onLoad(ex.circuit)}
            className="w-full text-left p-3 rounded-lg border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <FiZap className="text-primary shrink-0" />
              <div>
                <span className="font-display text-sm font-semibold text-foreground">{ex.name}</span>
                <p className="text-xs text-muted-foreground mt-0.5">{ex.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default ExampleCircuits;
