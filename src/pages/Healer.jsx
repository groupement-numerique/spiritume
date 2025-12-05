import React from 'react';
import HealerChat from '@/components/healer/HealerChat';
import { motion } from 'framer-motion';

export default function Healer() {
  return (
    <div className="min-h-screen pt-20 pb-12 px-4 md:px-8 relative">
        {/* Background Effects */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-10"
            >
                <h1 className="text-4xl md:text-5xl font-serif text-white mb-4">Sanctuary of Spirit</h1>
                <p className="text-slate-400 max-w-xl mx-auto">
                    A quiet space to explore your inner landscape with Spiritu's compassionate AI healer.
                    Ask for guidance, share a burden, or simply breathe.
                </p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
            >
                <HealerChat 
                    reportId={new URLSearchParams(window.location.search).get('reportId')}
                    context={new URLSearchParams(window.location.search).get('context')}
                />
            </motion.div>
            
            <div className="mt-8 text-center">
                 <p className="text-xs text-slate-600 max-w-2xl mx-auto border-t border-white/5 pt-6">
                    Disclaimer: Spiritu provides spiritual support and educational guidance, not medical or psychological treatment. 
                    If you have urgent safety or medical concerns, please contact local emergency services immediately.
                 </p>
            </div>
        </div>
    </div>
  );
}