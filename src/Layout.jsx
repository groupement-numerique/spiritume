import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { BrainCircuit, Menu, X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";

export default function Layout({ children, currentPageName }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:wght@400;600&display=swap');
        
        :root {
          --font-sans: 'Inter', sans-serif;
          --font-serif: 'Playfair Display', serif;
        }
        
        body {
          font-family: var(--font-sans);
        }
        
        h1, h2, h3, h4, h5, h6 {
          font-family: var(--font-serif);
        }
      `}</style>

      {/* Background Gradient Mesh */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]" />
        <div className="absolute top-[40%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-slate-900/80 blur-[100px]" />
      </div>

      <nav className="relative z-50 border-b border-white/5 backdrop-blur-md bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Link to={createPageUrl('Home')} className="flex items-center gap-2 group">
                <img 
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6930c6a117ce6d79818239fe/e444b6237_awakenby-spiritu-logo-3d.png" 
                  alt="AwakenBySpiritu" 
                  className="h-12 w-auto object-contain group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-500" 
                />
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Home')} className="text-sm text-slate-400 hover:text-white transition-colors">Home</Link>
              <Link to={createPageUrl('FAQ')} className="text-sm text-slate-400 hover:text-white transition-colors">FAQ</Link>
              <Link to={createPageUrl('Healer')} className="text-sm text-slate-400 hover:text-white transition-colors">AI Healer</Link>
              <Link to={createPageUrl('Assessment')} className="text-sm text-slate-400 hover:text-white transition-colors">Start Scan</Link>
              <Button asChild variant="outline" className="border-indigo-500/50 text-indigo-400 hover:bg-indigo-950 hover:text-indigo-300 hover:border-indigo-400">
                 <Link to={createPageUrl('Results')}>My Results</Link>
              </Button>
            </div>

            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-400 hover:text-white">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/5 bg-slate-950"
            >
              <div className="px-4 py-4 space-y-4">
                <Link to={createPageUrl('Home')} className="block text-sm text-slate-400" onClick={() => setIsMenuOpen(false)}>Home</Link>
                <Link to={createPageUrl('FAQ')} className="block text-sm text-slate-400" onClick={() => setIsMenuOpen(false)}>FAQ</Link>
                <Link to={createPageUrl('Healer')} className="block text-sm text-slate-400" onClick={() => setIsMenuOpen(false)}>AI Healer</Link>
                <Link to={createPageUrl('Assessment')} className="block text-sm text-slate-400" onClick={() => setIsMenuOpen(false)}>Start Scan</Link>
                <Link to={createPageUrl('Results')} className="block text-sm text-indigo-400" onClick={() => setIsMenuOpen(false)}>My Results</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="relative z-10 min-h-[calc(100vh-64px)]">
        {children}
      </main>

      <Toaster theme="dark" position="top-center" />
      <footer className="relative z-10 border-t border-white/5 bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <div className="flex justify-center gap-6 mb-8">
             <a href="https://youtube.com/@awakenbyspiritu" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">YouTube</a>
             <a href="https://www.facebook.com/profile.php?id=61584305680003" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Facebook</a>
             <a href="https://www.tiktok.com/@awakenbyspiritu" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">TikTok</a>
          </div>
          <p>© {new Date().getFullYear()} Spiritu. All rights reserved.</p>
          <p className="mt-2 text-xs text-slate-600">Voice-first emotional personality scanning product.</p>
        </div>
      </footer>
    </div>
  );
}