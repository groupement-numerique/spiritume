import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Send, Loader2, Sparkles, Shield, User, LogIn } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function HealerChat({ reportId, context }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const [error, setError] = useState(null);
  const [consent, setConsent] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const scrollRef = useRef(null);
  const initialMessageSentRef = useRef(false);

  // Initialize conversation
  useEffect(() => {
    let unsubscribe = () => {};
    
    const initChat = async () => {
      setIsInitializing(true);
      setError(null);
      
      try {
        // Check authentication first
        const isAuth = await base44.auth.isAuthenticated();
        setIsAuthenticated(isAuth);

        if (!isAuth) {
            setIsInitializing(false);
            return; // Stop here if not authenticated
        }

        // Create new conversation
        const conversation = await base44.agents.createConversation({
            agent_name: "healer",
            metadata: { name: "Healer Session" }
        });
        setConversationId(conversation.id);
        
        // Subscribe to updates
        unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
            setMessages(data.messages);
            setIsLoading(false);
        });

        // Handle context from report if provided
        if (reportId && context === 'healing_journey' && !initialMessageSentRef.current) {
            initialMessageSentRef.current = true;
            setIsLoading(true);
            try {
                const report = await base44.entities.Report.get(reportId);
                if (report) {
                    await base44.agents.addMessage(conversation.id, {
                        role: "user",
                        content: `I just completed an emotional scan. My emotional state is "${report.emotional_state}" and my personality archetype is "${report.personality_type}". 
                        
                        Summary of my report: ${report.summary}
                        
                        Based on this, what support do I need most right now? Please propose a specific healing journey from the Healing District at www.awakenbyspiritu.com that would help me.`
                    });
                }
            } catch (err) {
                console.error("Failed to fetch report for context:", err);
                setIsLoading(false);
            }
        }
      } catch (error) {
        console.error("Failed to init chat:", error);
        setError("Unable to connect to the Healer. Please check your connection or try again.");
      } finally {
        setIsInitializing(false);
      }
    };
    
    initChat();

    return () => {
        unsubscribe();
    };
  }, [reportId, context]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || !conversationId) return;
    
    const text = inputValue;
    setInputValue("");
    setIsLoading(true);

    try {
        await base44.agents.addMessage(conversationId, {
            role: "user",
            content: text
        });
    } catch (error) {
        console.error("Failed to send message:", error);
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-slate-950/50 rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-sm relative">
       {/* Header */}
       <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300">
                <Sparkles className="w-5 h-5" />
             </div>
             <div>
                <h3 className="font-serif text-white font-medium">Spiritu Healer</h3>
                <p className="text-xs text-slate-400">Compassionate AI Guidance</p>
             </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
             <Shield className="w-3 h-3" /> Private & Secure
          </div>
       </div>

       {/* Messages Area */}
       <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {messages.length === 0 && !error && (
                <div className="text-center text-slate-500 mt-10">
                    <p className="mb-2">👋 Welcome to your safe space.</p>
                    <p className="text-sm">I'm here to listen and offer grounded spiritual guidance.</p>
                </div>
            )}

            {!isAuthenticated && !isInitializing && (
                <div className="text-center text-slate-400 mt-10 bg-slate-900/50 p-6 rounded-xl border border-white/5 mx-4">
                    <Shield className="w-8 h-8 mx-auto mb-3 text-indigo-400" />
                    <h4 className="text-white font-serif text-lg mb-2">Authentication Required</h4>
                    <p className="text-sm mb-6 opacity-80">To ensure your privacy and save your healing journey, please sign in to continue.</p>
                    <Button 
                        onClick={() => base44.auth.redirectToLogin(window.location.href)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white"
                    >
                        <LogIn className="w-4 h-4 mr-2" />
                        Sign In to Chat
                    </Button>
                </div>
            )}

            {error && (
                <div className="text-center text-red-400 mt-10 bg-red-900/20 p-4 rounded-xl border border-red-500/20 mx-4">
                    <p className="mb-2 font-medium">Connection Error</p>
                    <p className="text-sm opacity-80 mb-4">{error}</p>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        className="border-red-500/50 text-red-300 hover:bg-red-950"
                        onClick={() => window.location.reload()}
                    >
                        Retry Connection
                    </Button>
                </div>
            )}
            
            {messages.map((msg, idx) => (
               <motion.div 
                 key={idx}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                 )}
               >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                    msg.role === 'user' ? "bg-slate-700 text-white" : "bg-indigo-900/50 text-indigo-300"
                  )}>
                     {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>
                  
                  <div className={cn(
                    "rounded-2xl p-4 text-sm leading-relaxed shadow-sm",
                    msg.role === 'user' 
                        ? "bg-slate-800 text-slate-100 rounded-tr-sm" 
                        : "bg-indigo-950/30 border border-indigo-500/20 text-slate-200 rounded-tl-sm"
                  )}>
                     <ReactMarkdown className="prose prose-invert prose-sm max-w-none">
                        {msg.content}
                     </ReactMarkdown>
                  </div>
               </motion.div>
            ))}
            
            {isLoading && (
                <div className="flex gap-3">
                   <div className="w-8 h-8 rounded-full bg-indigo-900/50 flex items-center justify-center shrink-0 animate-pulse">
                      <Sparkles className="w-4 h-4 text-indigo-300" />
                   </div>
                   <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-2xl rounded-tl-sm p-4 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                      <span className="text-xs text-slate-400">Reflecting...</span>
                   </div>
                </div>
            )}
            <div ref={scrollRef} />
          </div>
       </ScrollArea>

       {/* Input Area */}
       <div className="p-4 bg-slate-900/80 border-t border-white/5 backdrop-blur-md">
          {/* Consent Toggle */}
          <div className="flex items-center space-x-2 mb-4 px-1">
            <Switch id="consent-mode" checked={consent} onCheckedChange={setConsent} />
            <Label htmlFor="consent-mode" className="text-xs text-slate-400 cursor-pointer">
               I consent to personalized spiritual guidance
            </Label>
          </div>

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex gap-2"
          >
            <Input
               value={inputValue}
               onChange={(e) => setInputValue(e.target.value)}
               placeholder={
                   !isAuthenticated ? "Please sign in to chat..." :
                   isInitializing ? "Connecting..." : 
                   error ? "Connection failed" : 
                   "Share what's on your heart..."
               }
               disabled={isInitializing || !!error || !isAuthenticated}
               className="bg-slate-950/50 border-white/10 focus:border-indigo-500/50 text-white placeholder:text-slate-600 disabled:opacity-50"
            />
            <Button 
               type="submit" 
               disabled={!inputValue.trim() || isLoading || isInitializing || !!error || !isAuthenticated}
               className="bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
            >
               <Send className="w-4 h-4" />
            </Button>
          </form>
       </div>
    </div>
  );
}