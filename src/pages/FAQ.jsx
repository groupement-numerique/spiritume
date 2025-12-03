import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-24">
      <h1 className="text-4xl font-serif text-white text-center mb-16">Frequently Asked Questions</h1>
      
      <Accordion type="single" collapsible className="space-y-4">
        <AccordionItem value="item-1" className="border-white/10 bg-white/5 rounded-2xl px-6">
          <AccordionTrigger className="text-white hover:no-underline hover:text-indigo-300 text-lg">
            How does Spiritu analyze my personality?
          </AccordionTrigger>
          <AccordionContent className="text-slate-400 leading-relaxed">
            Spiritu analyzes your voice's tone, prosody and emotional markers together with answers to a short psychometric quiz to estimate personality traits and current emotional state. Our AI engine looks for micro-tremors and cadence shifts that indicate subconscious emotional states.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2" className="border-white/10 bg-white/5 rounded-2xl px-6">
          <AccordionTrigger className="text-white hover:no-underline hover:text-indigo-300 text-lg">
            How long does the test take?
          </AccordionTrigger>
          <AccordionContent className="text-slate-400 leading-relaxed">
            About 45–90 seconds total: 5 short quiz questions + a 30-second voice recording. It's designed to be intuitive and quick, capturing your immediate gut reactions rather than overthought responses.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3" className="border-white/10 bg-white/5 rounded-2xl px-6">
          <AccordionTrigger className="text-white hover:no-underline hover:text-indigo-300 text-lg">
            Is my voice data private?
          </AccordionTrigger>
          <AccordionContent className="text-slate-400 leading-relaxed">
            Yes — voice files are processed securely and stored only as needed for analysis. We use enterprise-grade encryption for all data transmission and storage. Your voice sample is used solely for your report generation.
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="item-4" className="border-white/10 bg-white/5 rounded-2xl px-6">
          <AccordionTrigger className="text-white hover:no-underline hover:text-indigo-300 text-lg">
            What do I get for €1?
          </AccordionTrigger>
          <AccordionContent className="text-slate-400 leading-relaxed">
            You receive a comprehensive breakdown of your primary emotional state, your personality archetype, and a detailed analysis of your key personality traits (such as openness, resilience, and social energy) along with actionable insights.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}