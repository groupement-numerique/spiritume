import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Send, Loader2, Sparkles, Shield, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from "@/lib/utils";

import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Mic, Send, Loader2, Sparkles, Shield, User } from 'lucide-react';

export default function HealerChat() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [consent, setConsent] = useState(false);
  const [voiceEmotionEnabled, setVoiceEmotionEnabled] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  // Initialize conversation
  useEffect(() => {
    let unsubscribe = null;
    const initChat = async () => {
      try {
        setError(null);
        // Check for existing conversation or create new
        const conversation = await base44.agents.createConversation({
            agent_name: "healer",
            metadata: { name: "Healer Session" }
        });
        setConversationId(conversation.id);
        
        // Subscribe to updates
        unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
            if (data && data.messages) {
                setMessages(data.messages);
                setIsLoading(false);
            }
        });
      } catch (error) {
        console.error("Failed to init chat:", error);
        setError("Unable to connect to the Spiritu Healer. Please try refreshing the page.");
      }
    };
    initChat();

    return () => {
        if (unsubscribe) unsubscribe();
    };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || !conversationId) return;
    
    const text = inputValue;
    // Optional: Attach voice emotion flag to the message context if supported later
    // For now we just send the text.
    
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
    <div className="flex flex-col h-[600px] bg-[#0b0725] rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative">
       {/* Header */}
       <div className="p-4 flex justify-between items-center bg-[#0b0725]">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => navigate(createPageUrl('Home'))}>
             <ArrowLeft className="w-5 h-5" />
          </Button>
          <h3 className="font-serif text-white text-lg font-medium">Spiritu</h3>
          <div className="w-10" /> {/* Spacer for centering */}
       </div>

       {/* Messages Area */}
       <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                    {error}
                </div>
            )}
            
            {!error && messages.length === 0 && (
                <div className="text-center text-slate-500 mt-10">
                    <p className="mb-2">👋 Welcome to Spiritu.</p>
                    <p className="text-sm">Your compassionate spiritual companion.</p>
                </div>
            )}
            
            {messages.map((msg, idx) => (
               <motion.div 
                 key={idx}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className={cn(
                    "flex gap-3",
                    msg.role === 'user' ? "ml-auto flex-row-reverse justify-start items-end" : "justify-start items-start"
                 )}
               >
                   {/* User gets no avatar in this design, assistant gets one if we want, but design JSON had just bubbles. 
                       Actually JSON shows 'assistant' aligned flex-start, 'user' flex-end. 
                       Let's follow the JSON bubble style strictly. */}
                  
                  <div className={cn(
                    "p-3 rounded-2xl text-sm leading-relaxed max-w-[78%]",
                    msg.role === 'user' 
                        ? "bg-gradient-to-r from-[#6b21a8] to-[#9f7aea] text-[#0b0725]" 
                        : "bg-[#ffffff0f] text-[#F7F3FF]"
                  )}>
                     <ReactMarkdown className="prose prose-invert prose-sm max-w-none">
                        {msg.content}
                     </ReactMarkdown>
                  </div>
               </motion.div>
            ))}
            
            {isLoading && (
               <div className="flex justify-start">
                   <div className="bg-[#ffffff0f] rounded-2xl p-3 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#F7F3FF]" />
                      <span className="text-xs text-[#F7F3FF]/70">Thinking...</span>
                   </div>
               </div>
            )}
            <div ref={scrollRef} />
          </div>
       </ScrollArea>

       {/* Input Area */}
       <div className="p-3 bg-[#0b0725] border-t border-white/5">
          {/* Consent Toggle moved to be less intrusive or integrated? 
              JSON didn't show it, but we should keep it for compliance. 
              I'll keep it small above input or maybe in a settings menu? 
              For safety I will keep it but styled minimally. */}
          <div className="flex items-center justify-center mb-2 opacity-60 hover:opacity-100 transition-opacity">
            <Switch id="consent-mode" className="scale-75 mr-2" checked={consent} onCheckedChange={setConsent} />
            <Label htmlFor="consent-mode" className="text-[10px] text-slate-400 cursor-pointer">
               Personalization Consent
            </Label>
          </div>

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex gap-2 items-center"
          >
            <div className="flex-1 flex items-center bg-[#ffffff0f] rounded-full px-2">
                <Input
                   value={inputValue}
                   onChange={(e) => setInputValue(e.target.value)}
                   placeholder="Ask Spiritu…"
                   className="bg-transparent border-none focus-visible:ring-0 text-white placeholder:text-slate-400 h-12"
                />
            </div>
            
            <Button 
                type="button"
                onClick={() => setVoiceEmotionEnabled(!voiceEmotionEnabled)}
                className={cn(
                    "rounded-full w-12 h-12 p-0 transition-colors",
                    voiceEmotionEnabled ? "bg-[#9f7aea] text-[#0b0725]" : "bg-[#ffffff0f] text-white hover:bg-[#ffffff1f]"
                )}
            >
               <Mic className="w-5 h-5" />
            </Button>

            <Button 
               type="submit" 
               disabled={!inputValue.trim() || isLoading}
               className="bg-[#9f7aea] hover:bg-[#8b5cf6] text-[#0b0725] rounded-full w-[72px] h-10 font-medium"
            >
               Send
            </Button>
          </form>
       </div>
    </div>
  );
}