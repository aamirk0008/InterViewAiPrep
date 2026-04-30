/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { Landing } from './components/Landing';
import { Setup } from './components/Setup';
import { InterviewRoom } from './components/InterviewRoom';
import { Results } from './components/Results';
import { AlertCircle } from 'lucide-react';

type AppState = 'IDLE' | 'SETUP' | 'INTERVIEWING' | 'COMPLETED';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [appState, setAppState] = useState<AppState>('IDLE');
  const [currentInterviewId, setCurrentInterviewId] = useState<string | null>(null);
  const [interviewConfig, setInterviewConfig] = useState<{ role: string; level: string } | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleStart = async () => {
    setError(null);
    try {
      if (!user) {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      }
      setAppState('SETUP');
    } catch (err: unknown) {
      console.error('Auth Error:', err);
      const message = err instanceof Error ? err.message : 'An unexpected error occurred during sign-in.';
      setError(message);
    }
  };

  const handleSetupComplete = async (config: { role: string; level: string }) => {
    if (!user) return;
    
    setInterviewConfig(config);
    
    try {
      const interviewRef = await addDoc(collection(db, 'interviews'), {
        userId: user.uid,
        role: config.role,
        experienceLevel: config.level,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setCurrentInterviewId(interviewRef.id);
      setAppState('INTERVIEWING');
    } catch (error) {
      console.error('Error starting interview:', error);
    }
  };

  const handleInterviewComplete = async (overallFeedback: string, score: number) => {
    if (!currentInterviewId) return;
    
    try {
      await updateDoc(doc(db, 'interviews', currentInterviewId), {
        status: 'completed',
        overallFeedback,
        score,
        updatedAt: serverTimestamp()
      });
      setAppState('COMPLETED');
    } catch (error) {
      console.error('Error finishing interview:', error);
    }
  };

  return (
    <div className="min-h-screen bg-bg-deep text-[#e5e5e5] font-sans selection:bg-accent selection:text-black">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border-subtle bg-bg-soft/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-accent to-accent-dark shadow-lg shadow-accent/10" />
            <span className="text-xl tracking-[0.2em] uppercase font-light text-accent">InterviewSphere</span>
          </div>
          
          <div className="flex items-center gap-8">
            {user && (
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10" />
                <span className="text-[10px] uppercase tracking-widest text-[#888] font-medium">{user.isAnonymous ? 'M. Sterling' : user.email}</span>
              </div>
            )}
            {user && (
              <button 
                onClick={() => auth.signOut()}
                className="text-[10px] uppercase tracking-[0.2em] text-[#666] hover:text-accent transition-colors pb-0.5 border-b border-transparent hover:border-accent"
                title="Sign Out"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-16 min-h-screen">
        <AnimatePresence mode="wait">
          {error ? (
            <div className="flex flex-col items-center justify-center p-20 text-center max-w-2xl mx-auto h-[calc(100-64px)]">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-8">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-3xl font-serif italic text-white mb-4">Connection Issue</h2>
              <p className="text-[#888] mb-10 leading-relaxed font-serif italic">
                {error}
              </p>
              <button 
                onClick={() => setError(null)}
                className="px-10 py-5 bg-accent text-black font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-accent-dark transition-all"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              {appState === 'IDLE' && (
                <Landing key="landing" onStart={handleStart} />
              )}
              {appState === 'SETUP' && (
                <Setup key="setup" onComplete={handleSetupComplete} onBack={() => setAppState('IDLE')} />
              )}
              {appState === 'INTERVIEWING' && (
                <InterviewRoom 
                  key="interview"
                  interviewId={currentInterviewId!} 
                  config={interviewConfig!} 
                  onComplete={handleInterviewComplete}
                />
              )}
              {appState === 'COMPLETED' && (
                <Results 
                  key="results"
                  interviewId={currentInterviewId!} 
                  onRestart={() => setAppState('IDLE')} 
                />
              )}
            </>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Decoration */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent/30 to-transparent pointer-none" />
    </div>
  );
}
