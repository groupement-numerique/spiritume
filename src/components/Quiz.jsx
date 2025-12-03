import React from 'react';
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const QUESTIONS = [
  {
    id: 'q1',
    text: "When you wake up in the morning, what is your first instinctive feeling?",
    options: [
      "Excitement for the day ahead",
      "Anxiety about tasks",
      "Neutral/Indifferent",
      "Exhaustion/Dread"
    ]
  },
  {
    id: 'q2',
    text: "In social situations, you typically feel:",
    options: [
      "Energized and connected",
      "Observant but guarded",
      "Overwhelmed and drained",
      "Present but detached"
    ]
  },
  {
    id: 'q3',
    text: "How do you handle unexpected changes to your plans?",
    options: [
      "I adapt quickly and find new opportunities",
      "I get frustrated but manage",
      "I feel anxious and paralyzed",
      "I ignore them and stick to routine"
    ]
  },
  {
    id: 'q4',
    text: "Which word best describes your decision-making style?",
    options: [
      "Intuitive",
      "Analytical",
      "Emotional",
      "Impulsive"
    ]
  },
  {
    id: 'q5',
    text: "What are you seeking most in your life right now?",
    options: [
      "Stability and peace",
      "Achievement and growth",
      "Connection and love",
      "Adventure and novelty"
    ]
  }
];

export default function Quiz({ onComplete }) {
  const [currentQ, setCurrentQ] = React.useState(0);
  const [answers, setAnswers] = React.useState({});

  const handleAnswer = (value) => {
    const newAnswers = { ...answers, [QUESTIONS[currentQ].id]: value };
    setAnswers(newAnswers);
    
    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(curr => curr + 1), 300);
    } else {
      onComplete(newAnswers);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        key={currentQ}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8"
      >
        <div className="mb-8">
          <span className="text-xs font-medium text-indigo-400 uppercase tracking-wider">Question {currentQ + 1} of {QUESTIONS.length}</span>
          <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
            <motion.div 
              className="h-full bg-indigo-500" 
              initial={{ width: `${((currentQ) / QUESTIONS.length) * 100}%` }}
              animate={{ width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        <h3 className="text-xl font-serif mb-8 text-white leading-relaxed">
          {QUESTIONS[currentQ].text}
        </h3>

        <RadioGroup onValueChange={handleAnswer} className="space-y-4">
          {QUESTIONS[currentQ].options.map((opt, idx) => (
            <div key={idx} className="relative">
              <RadioGroupItem value={opt} id={`opt-${idx}`} className="peer sr-only" />
              <Label
                htmlFor={`opt-${idx}`}
                className="flex items-center p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 cursor-pointer transition-all peer-data-[state=checked]:bg-indigo-600 peer-data-[state=checked]:border-indigo-500 text-slate-300 peer-data-[state=checked]:text-white"
              >
                {opt}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </motion.div>
    </div>
  );
}