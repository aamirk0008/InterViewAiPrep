import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Briefcase, Trophy, Mic } from 'lucide-react';
import { cn } from '../lib/utils';

interface SetupProps {
  onComplete: (config: { role: string; level: string }) => void;
  onBack: () => void;
}

const LEVELS = ['Junior', 'Intermediate', 'Senior', 'Lead'];

export function Setup({ onComplete, onBack }: SetupProps) {
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('Intermediate');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role.trim()) {
      onComplete({ role, level });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-20 flex flex-col items-center">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onBack}
        className="self-start flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </motion.button>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full p-12 rounded-sm border border-border-subtle bg-bg-soft"
      >
        <h2 className="text-3xl font-serif italic text-white mb-2">Configure Session</h2>
        <p className="text-[#666] text-sm mb-12 font-serif italic">Define your professional vectors for the AI Proctor.</p>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-accent mb-4">Target Track / Role</label>
            <div className="relative">
              <Briefcase className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
              <input
                autoFocus
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Principal Software Architect"
                className="w-full bg-transparent border-b border-border-subtle rounded-none py-4 pl-8 pr-4 text-white placeholder:text-[#333] focus:outline-none focus:border-accent transition-all font-serif italic"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-accent mb-4">Seniority Vector</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLevel(l)}
                  className={cn(
                    "py-3 px-4 border text-[10px] uppercase tracking-widest font-bold transition-all",
                    level === l 
                      ? "bg-accent border-accent text-black" 
                      : "bg-transparent border-border-subtle text-[#444] hover:border-[#666] hover:text-[#888]"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!role.trim()}
            className="w-full py-5 bg-transparent border border-accent text-accent hover:bg-accent hover:text-black font-bold uppercase tracking-[0.3em] text-[11px] transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
          >
            Initiate Examination
          </button>
        </form>
      </motion.div>

      <div className="mt-10 flex items-center gap-8 opacity-40">
        <div className="flex items-center gap-2 text-sm">
          <Mic className="w-4 h-4" />
          <span>Microphone Required</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Trophy className="w-4 h-4" />
          <span>AI-Driven Analysis</span>
        </div>
      </div>
    </div>
  );
}
