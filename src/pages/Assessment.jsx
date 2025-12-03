import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import Quiz from '@/components/Quiz';
import AudioRecorder from '@/components/AudioRecorder';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export default function Assessment() {
  const [step, setStep] = useState('quiz'); // quiz, audio, complete
  const [quizData, setQuizData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleQuizComplete = (data) => {
    setQuizData(data);
    setStep('audio');
  };

  const handleAudioComplete = async (fileUrl) => {
    setIsSubmitting(true);
    try {
      const scan = await base44.entities.Scan.create({
        quiz_answers: quizData,
        audio_url: fileUrl,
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
          {step === 'quiz' && "First, let's calibrate."}
          {step === 'audio' && "Now, find your voice."}
        </h2>
        <p className="text-slate-400">
          {step === 'quiz' && "Answer these 5 quick questions to establish your psychometric baseline."}
          {step === 'audio' && "Record a 30-second sample. We'll analyze the prosody and tone, not just the words."}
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