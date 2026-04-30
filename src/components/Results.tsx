import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Sparkles } from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, orderBy, query } from 'firebase/firestore';

interface ResultsProps {
  interviewId: string;
  onRestart: () => void;
}

interface InterviewData {
  role: string;
  experienceLevel: string;
  score: number;
  overallFeedback: string;
}

interface TurnData {
  question: string;
  answer: string;
  feedback: {
    clarity: number;
    conciseness: number;
    confidence: number;
    analysis: string;
  };
}

export function Results({ interviewId, onRestart }: ResultsProps) {
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [turns, setTurns] = useState<TurnData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const interviewDoc = await getDoc(doc(db, 'interviews', interviewId));
      if (interviewDoc.exists()) {
        setInterview(interviewDoc.data());
      }

      const turnsSnapshot = await getDocs(
        query(collection(db, `interviews/${interviewId}/turns`), orderBy('timestamp', 'asc'))
      );
      setTurns(turnsSnapshot.docs.map(d => d.data()));
      setLoading(false);
    }
    loadData();
  }, [interviewId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const averageClarity = Math.round(turns.reduce((acc, t) => acc + (t.feedback?.clarity || 0), 0) / (turns.length || 1));
  const averageConciseness = Math.round(turns.reduce((acc, t) => acc + (t.feedback?.conciseness || 0), 0) / (turns.length || 1));
  const averageConfidence = Math.round(turns.reduce((acc, t) => acc + (t.feedback?.confidence || 0), 0) / (turns.length || 1));

  return (
    <div className="max-w-6xl mx-auto px-8 py-20">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-20"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-accent/30 bg-accent/5 text-accent text-[10px] font-medium mb-8 uppercase tracking-[0.3em]">
          <Trophy className="w-3 h-3" />
          Examination Concluded
        </div>
        <h2 className="text-6xl font-serif italic font-light tracking-tight mb-4">Professional Insights</h2>
        <p className="text-[#666] uppercase tracking-[0.3em] text-[10px] font-bold">{interview?.role} • {interview?.experienceLevel}</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12">
        <div className="space-y-12">
          {/* Executive Summary Section */}
          <div className="p-12 rounded-sm bg-bg-soft border border-border-subtle relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12">
              <div className="text-9xl font-serif italic text-white/5 leading-none select-none">{interview?.score}</div>
            </div>
            
            <div className="flex items-baseline gap-4 mb-12">
              <div className="text-8xl font-serif italic text-accent leading-none">{interview?.score}</div>
              <div className="text-xl font-serif italic text-[#444] tracking-widest">/ 100</div>
            </div>

            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent mb-8 flex items-center gap-3">
              <Sparkles className="w-4 h-4" />
              Intelligence Synthesis
            </h3>
            
            <div className="space-y-6 text-xl text-[#eee] leading-relaxed font-serif italic font-light">
              {interview?.overallFeedback?.split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Breakdown Section */}
          <div className="space-y-8">
            <h3 className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold mb-10">Vector Analysis Breakdown</h3>
            <div className="space-y-6">
              {turns.map((turn, i) => (
                <div key={i} className="p-10 rounded-sm bg-bg-soft/50 border border-border-subtle group hover:border-accent transition-colors duration-500">
                  <div className="flex justify-between items-start mb-8">
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#444]">Exchange {i+1}</span>
                    <div className="flex gap-8">
                      {['Clarity', 'Conciseness', 'Confidence'].map((attr) => (
                        <div key={attr} className="text-right">
                          <div className="text-[10px] font-mono text-accent uppercase tracking-widest">{turn.feedback?.[attr.toLowerCase()]}</div>
                          <div className="text-[8px] uppercase tracking-tighter text-[#444]">{attr}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="text-lg font-serif italic text-white mb-6">"{turn.question}"</p>
                  <p className="text-sm text-[#888] border-l border-accent/20 pl-6 py-1 mb-8 font-serif leading-relaxed italic">{turn.answer}</p>
                  <div className="text-[11px] text-[#666] leading-relaxed font-light mt-8 border-t border-white/5 pt-6">
                    <span className="font-bold uppercase tracking-widest text-accent text-[9px] mr-3">Proctor Observation:</span>
                    {turn.feedback?.analysis}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Intelligence */}
        <div className="space-y-12">
          <div className="bg-bg-soft border border-border-subtle rounded-sm p-10 flex flex-col gap-12 sticky top-24">
            <h3 className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">Aggregate Metrics</h3>
            
            {[
              { label: 'Eloquence', val: averageClarity },
              { label: 'Precision', val: averageConciseness },
              { label: 'Authority', val: averageConfidence }
            ].map(stat => (
              <div key={stat.label} className="space-y-4">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span>{stat.label}</span>
                  <span className="text-accent">{stat.val}/10</span>
                </div>
                <div className="h-[1px] w-full bg-[#222]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.val * 10}%` }}
                    className="h-full bg-accent"
                  />
                </div>
              </div>
            ))}

            <div className="pt-10 border-t border-border-subtle flex flex-col gap-4">
               <button 
                onClick={onRestart}
                className="w-full py-5 bg-accent text-black font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-accent-dark transition-all"
              >
                Retake Examination
              </button>
              <button 
                className="w-full py-5 bg-transparent border border-border-subtle text-[#666] font-bold text-[10px] uppercase tracking-[0.3em] hover:border-[#888] hover:text-[#888] transition-all"
                onClick={() => window.print()}
              >
                Archive Report (PDF)
              </button>
            </div>

            <div className="text-center pt-8">
              <p className="text-[10px] text-[#444] font-serif italic leading-relaxed">
                Elite discourse is forged through rigorous simulation. Continue your practice to master the art of the interview.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
