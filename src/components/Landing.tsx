import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface LandingProps {
  onStart: () => void;
}

export function Landing({ onStart }: LandingProps) {
  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-6 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/5 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent-dark/5 blur-[120px] rounded-full animate-pulse" />

      <div className="relative z-10 max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-accent/30 bg-accent/5 text-accent text-[10px] font-medium mb-8 uppercase tracking-[0.3em]"
        >
          <Sparkles className="w-3 h-3" />
          Eloquent AI Proctoring
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-7xl md:text-8xl font-serif italic font-light tracking-tight leading-[0.9] mb-12 text-white"
        >
          Elevate your <br />
          <span className="text-accent underline decoration-accent/20 underline-offset-8">Discourse.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-[#888] text-lg md:text-xl max-w-2xl mx-auto mb-16 font-serif italic leading-relaxed"
        >
          Experience a refined mock interview with a highly adaptive AI proctor. Receive precision analysis on your delivery and confidence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <button
            onClick={onStart}
            className="group relative px-10 py-5 bg-accent hover:bg-accent-dark text-black rounded-sm font-bold text-sm uppercase tracking-[0.2em] transition-all duration-300"
          >
            Start Session
          </button>
          
          <div className="text-[#666] text-xs uppercase tracking-widest font-light">
            Secure • Private • Professional
          </div>
        </motion.div>
      </div>

      {/* Decorative Features */}
      <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl">
        {[
          { label: "Oral Examination", desc: "Speak directly with our AI proctor via high-gain studio-grade interaction." },
          { label: "Adaptive Depth", desc: "Scenarios evolve based on your responses and track seniority." },
          { label: "Refined Insights", desc: "Surgical analysis of speech patterns, clarity, and authoritative tone." }
        ].map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + i * 0.1 }}
            className="group"
          >
            <div className="text-accent font-medium mb-4 uppercase tracking-[0.2em] text-[10px] transition-colors">{f.label}</div>
            <p className="text-[#666] text-sm leading-relaxed font-light group-hover:text-[#888] transition-colors">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
