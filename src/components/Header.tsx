import { motion } from 'framer-motion';
import { FiCpu } from 'react-icons/fi';
import { TbAtom2Filled } from 'react-icons/tb';

const Header = () => {
  return (
    <header className="relative overflow-hidden py-12 px-6">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-1/4 w-64 h-64 rounded-full bg-secondary/10 blur-3xl animate-float" />
        <div className="absolute top-20 right-1/4 w-48 h-48 rounded-full bg-primary/10 blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-10 left-1/2 w-72 h-72 rounded-full bg-accent/5 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center gap-3 mb-4"
        >
          <TbAtom2Filled className="text-4xl text-primary animate-spin-slow" />
          <FiCpu className="text-3xl text-secondary" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-display font-bold gradient-text mb-4"
        >
          Quantum Circuit Simulator
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-muted-foreground text-lg max-w-2xl mx-auto"
        >
          Build, simulate, and visualize quantum circuits interactively.
          Explore superposition, entanglement, and quantum gates.
        </motion.p>
      </div>
    </header>
  );
};

export default Header;
