import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { useVoice } from '../hooks/useVoice';
import { generateQuestion, analyzeTurn, generateOverallFeedback, TurnFeedback } from '../services/geminiService';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface InterviewRoomProps {
  interviewId: string;
  config: { role: string; level: string };
  onComplete: (feedback: string, score: number) => void;
}

const MAX_QUESTIONS = 5;

export function InterviewRoom({ interviewId, config, onComplete }: InterviewRoomProps) {
  const { isListening, transcript, startListening, stopListening, speak, hasSupport } = useVoice();
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [questionCount, setQuestionCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [turns, setTurns] = useState<{ question: string; answer: string; feedback: TurnFeedback }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const processingRef = useRef(false);

  // Initial question
  useEffect(() => {
    if (questionCount === 0 && !isProcessing) {
      nextTurn();
    }
  }, []);

  const nextTurn = async () => {
    if (processingRef.current) return;
    processingRef.current = true;
    setIsProcessing(true);
    setError(null);

    try {
      if (questionCount >= MAX_QUESTIONS) {
        const result = await generateOverallFeedback(turns);
        onComplete(result.summary, result.score);
        return;
      }

      const question = await generateQuestion(config.role, config.level, turns);
      setCurrentQuestion(question);
      setQuestionCount(prev => prev + 1);
      
      // AI speaks the question
      await speak(question);
    } catch (err: unknown) {
      setError("Failed to generate next question. Please try again.");
      console.error(err);
    } finally {
      setIsProcessing(false);
      processingRef.current = false;
    }
  };

  const handleFinishAnswer = async () => {
    if (!transcript.trim() || isProcessing) return;
    
    setIsProcessing(true);
    stopListening();
    
    try {
      const turnFeedback = await analyzeTurn(currentQuestion, transcript);
      
      // Save to Firebase
      await addDoc(collection(db, `interviews/${interviewId}/turns`), {
        question: currentQuestion,
        answer: transcript,
        feedback: turnFeedback,
        timestamp: serverTimestamp()
      });

      setTurns(prev => [...prev, { 
        question: currentQuestion, 
        answer: transcript, 
        feedback: turnFeedback 
      }]);

      await nextTurn();
    } catch (err: unknown) {
      setError("Failed to analyze response.");
      console.error(err);
      setIsProcessing(false);
    }
  };

  if (!hasSupport) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
        <h2 className="text-2xl font-bold mb-4">Browser Not Supported</h2>
        <p className="text-white/60 mb-8 max-w-md">Your browser does not support the Web Speech API. Please try using a modern version of Chrome or Edge.</p>
        <button onClick={() => window.location.reload()} className="px-8 py-3 bg-white text-black rounded-full font-bold">Refresh App</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-12">
      <div className="flex items-center justify-between mb-12 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_rgba(197,160,89,0.5)] animate-pulse" />
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">Oral Examination • {config.role} ({config.level})</h2>
        </div>
        <div className="text-[10px] font-mono text-[#666] uppercase tracking-[0.2em]">
          Vector {questionCount} / {MAX_QUESTIONS}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12">
        <div className="space-y-12">
          {/* Proctor Section */}
          <div className="bg-bg-soft border border-border-subtle rounded-sm aspect-[16/9] flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute w-64 h-64 bg-accent opacity-5 rounded-full blur-[100px]" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="z-10 text-center px-12 max-w-2xl"
              >
                <div className="text-[10px] uppercase tracking-[0.3em] text-accent mb-6 font-medium">Proctoring Active</div>
                <h2 className="text-3xl font-serif italic text-white leading-relaxed mb-10 min-h-[3.6em]">
                  {currentQuestion ? `"${currentQuestion}"` : "Initializing Proctor..."}
                </h2>

                {/* Audio Visualizer Sim */}
                <div className="flex items-center justify-center space-x-1.5 h-8">
                  {[4, 8, 12, 6, 10, 4].map((h, i) => (
                    <motion.div 
                      key={i}
                      animate={{ height: isProcessing ? [h*2, h*3, h*2] : h*2 }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.1 }}
                      className="w-1 bg-accent rounded-full" 
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/5">
              <motion.div 
                className="h-full bg-accent shadow-[0_0_10px_rgba(197,160,89,0.5)]"
                initial={{ width: 0 }}
                animate={{ width: `${(questionCount / MAX_QUESTIONS) * 100}%` }}
              />
            </div>
          </div>

          {/* Candidate Response Section */}
          <div className="flex items-end gap-8 bg-bg-soft/50 border border-border-subtle p-8 rounded-sm">
            <div className="flex-1 space-y-4">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#444] font-bold">Candidate Feedback Output</div>
              <div className="min-h-[60px]">
                {transcript ? (
                  <p className="text-xl font-serif italic text-[#eee] leading-relaxed">
                    {transcript}
                    {isListening && <span className="inline-block w-[2px] h-6 ml-2 bg-accent animate-pulse align-middle" />}
                  </p>
                ) : (
                  <p className="text-sm font-serif italic text-[#444]">
                    {isListening ? "System is capturing your audio..." : "Initiate audio capture to respond."}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              {!isListening ? (
                <button
                  disabled={isProcessing}
                  onClick={startListening}
                  className="px-8 py-3 bg-accent text-black text-[10px] uppercase tracking-widest font-bold hover:bg-accent-dark transition-colors disabled:opacity-30"
                >
                  Capture
                </button>
              ) : (
                <>
                  <button
                    onClick={stopListening}
                    className="px-6 py-3 bg-transparent border border-border-subtle text-[10px] uppercase tracking-widest text-[#666] hover:text-white transition-colors"
                  >
                    Mute
                  </button>
                  <button
                    onClick={handleFinishAnswer}
                    disabled={!transcript.trim() || isProcessing}
                    className="px-8 py-3 bg-accent text-black text-[10px] uppercase tracking-widest font-bold hover:bg-accent-dark transition-colors"
                  >
                    Submit
                  </button>
                </>
              )}
            </div>
          </div>
          {error && (
            <div className="p-4 bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] uppercase tracking-widest font-bold flex items-center gap-3">
              <AlertCircle className="w-3 h-3" />
              {error}
            </div>
          )}
        </div>

        {/* Intelligence Sidebar */}
        <div className="space-y-12">
          <div className="bg-bg-soft border border-border-subtle rounded-sm p-10 flex-1">
            <h3 className="text-[10px] uppercase tracking-[0.3em] text-accent mb-12 font-semibold">Real-time Pulse</h3>
            
            <div className="space-y-10">
              {['Confidence', 'Clarity', 'Conciseness'].map((stat) => (
                <div key={stat} className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-serif italic">{stat}</span>
                    <span className="text-[10px] font-mono text-accent">Active tracking</span>
                  </div>
                  <div className="h-[1px] bg-[#222] w-full">
                    <motion.div 
                      className="h-full bg-accent"
                      initial={{ width: 0 }}
                      animate={{ width: `${(turns.length / MAX_QUESTIONS) * 100}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#666] leading-relaxed font-light italic">
                    Analysis based on turn {turns.length} vectors.
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-accent text-black rounded-sm p-8 h-40 flex flex-col justify-between shadow-xl shadow-accent/5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Session Progress</span>
              <span className="text-xs font-mono font-bold tracking-tighter">{questionCount < 10 ? `0${questionCount}` : questionCount} / {MAX_QUESTIONS < 10 ? `0${MAX_QUESTIONS}` : MAX_QUESTIONS}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-serif italic font-light tracking-tighter">
                  {isProcessing ? "Analyzing" : "Awaiting"}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest">Signal</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[4px]">
          <div className="bg-bg-soft border border-border-subtle p-12 rounded-sm max-w-sm text-center space-y-6">
            <div className="w-12 h-12 border border-accent border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="space-y-2">
              <h3 className="text-sm uppercase tracking-[0.3em] font-bold text-accent">Processing Vectors</h3>
              <p className="text-xs text-[#666] font-serif italic">The Proctor is synthesizing your response...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
