import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu, X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout({ children, currentPageName }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-indigo-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        :root {
          --font-sans: 'Inter', sans-serif;
        }
        
        body {
          font-family: var(--font-sans);
        }
      `}</style>

      <nav className="relative z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Link to={createPageUrl('Home')} className="flex items-center gap-2">
                <img src="https://placehold.co/32x32/5b21b6/white?text=S" alt="Spiritu Logo" className="rounded-md" />
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  Spiritu
                </span>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Home')} className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Home</Link>
              <Link to={createPageUrl('FAQ')} className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">FAQ</Link>
              <Link to={createPageUrl('Assessment')} className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">App</Link>
              <Button asChild className="bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg px-6">
                 <Link to={createPageUrl('Assessment')}>Try Spiritu — €1</Link>
              </Button>
            </div>

            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-600 hover:text-slate-900">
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
              className="md:hidden border-t border-slate-100 bg-white overflow-hidden"
            >
              <div className="px-4 py-4 space-y-4">
                <Link to={createPageUrl('Home')} className="block text-sm font-medium text-slate-600" onClick={() => setIsMenuOpen(false)}>Home</Link>
                <Link to={createPageUrl('FAQ')} className="block text-sm font-medium text-slate-600" onClick={() => setIsMenuOpen(false)}>FAQ</Link>
                <Link to={createPageUrl('Assessment')} className="block text-sm font-medium text-slate-600" onClick={() => setIsMenuOpen(false)}>App</Link>
                <Link to={createPageUrl('Assessment')} className="block text-sm font-bold text-indigo-700" onClick={() => setIsMenuOpen(false)}>Try Spiritu — €1</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="relative z-10 min-h-[calc(100vh-64px)]">
        {children}
      </main>

      <footer className="border-t border-slate-100 bg-slate-50 py-12 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} Spiritu — <Link to="#" className="hover:text-slate-800 underline underline-offset-4">Privacy</Link> • <Link to="#" className="hover:text-slate-800 underline underline-offset-4">Terms</Link></p>
        </div>
      </footer>
    </div>
  );
}