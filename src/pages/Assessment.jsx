import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import Quiz from '@/components/Quiz';
import AudioRecorder from '@/components/AudioRecorder';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export default function Assessment() {
  const [step, setStep] = useState('quiz'); // quiz, audio, email
  const [quizData, setQuizData] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleQuizComplete = (data) => {
    setQuizData(data);
    setStep('audio');
  };

  const handleAudioComplete = (url) => {
    setAudioUrl(url);
    setStep('email');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSubmitting(true);
    try {
      const scan = await base44.entities.Scan.create({
        quiz_answers: quizData,
        audio_url: audioUrl,
        email: email,
        status: 'started',
        is_paid: false
      });
      
      // Add small delay for UX
      setTimeout(() => {
         navigate(`${createPageUrl('Checkout')}?scanId=${scan.id}`);
      }, 1000);
    } catch (error) {
      console.error("Failed to save scan:", error);
      setIsSubmitting(false);
      alert("Something went wrong saving your data. Please try again.");
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center mb-12">
        <h2 className="text-3xl font-serif text-white mb-4">
          {step === 'quiz' && "First, let's get to know you."}
          {step === 'audio' && "Share a meaningful moment."}
          {step === 'email' && "Where should we send the results?"}
        </h2>
        <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
          {step === 'quiz' && "Answer these 5 quick questions to help us establish your unique psychometric baseline."}
          {step === 'audio' && "Please describe a memory that deeply moved you—whether it was intense joy, sadness, or awe. Don't just recount the event; try to relive the feeling as you speak so we can hear the true emotion in your voice."}
          {step === 'email' && "We will email you the full, personalized personality report once the analysis is complete."}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <Quiz onComplete={handleQuizComplete} />
          </motion.div>
        )}

        {step === 'audio' && (
          <motion.div
            key="audio"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
             <AudioRecorder onRecordingComplete={handleAudioComplete} />
          </motion.div>
        )}

        {step === 'email' && (
          <motion.div
            key="email"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md mx-auto"
          >
            <form onSubmit={handleEmailSubmit} className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md space-y-6">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-slate-300">Email Address</label>
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="you@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 font-medium transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Continue to Results"}
              </button>
            </form>
          </motion.div>
        )}
        
        {isSubmitting && (
           <motion.div
              key="submitting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50"
           >
             <div className="text-center">
               <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4 animate-bounce" />
               <h3 className="text-2xl font-serif text-white">Saving your session...</h3>
             </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}