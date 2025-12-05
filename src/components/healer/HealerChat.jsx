import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

/**
 * HealerChatSDK (Base44 agents SDK)
 * - Uses base44.agents.createConversation/addMessage/subscribeToConversation
 */

export default function HealerChatSDK() {
  const AGENT_NAME = "healer"; // exact agent id in your Base44 Agents panel
  const [messages, setMessages] = useState([]); 
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    // scroll to bottom on messages change
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Initialize conversation when component mounts
    let unsubscribe;
    
    const initChat = async () => {
      try {
        // create or resume a conversation
        const conv = await base44.agents.createConversation({ 
            agent_name: AGENT_NAME,
            metadata: { name: "Healer Session" }
        });
        setConversationId(conv.id);

        // subscribe to conversation events
        unsubscribe = base44.agents.subscribeToConversation(conv.id, (data) => {
            if (data && data.messages) {
                setMessages(data.messages);
                // If the last message is from the assistant, we are done loading
                const lastMsg = data.messages[data.messages.length - 1];
                if (lastMsg && lastMsg.role === 'assistant') {
                    setIsLoading(false);
                }
            }
        });

      } catch (err) {
        console.error("Error initializing conversation:", err);
        setMessages((prev) => [...prev, { role: "assistant", content: "Unable to start conversation. Please refresh." }]);
      }
    };

    initChat();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !conversationId) return;
    const text = input.trim();
    setInput("");
    setIsLoading(true);

    try {
      // Call addMessage (SDK will forward to agent)
      await base44.agents.addMessage(conversationId, {
        role: "user",
        content: text,
      });
      
      // The subscription will update the UI
    } catch (err) {
      console.error("Error sending message via SDK:", err);
      setMessages((prev) => [...prev, { role: "assistant", content: "Hmm… something went wrong." }]);
      setIsLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="w-full h-[520px] flex flex-col bg-indigo-950 p-4 rounded-2xl shadow-2xl border border-white/5">
      {/* message area */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent pr-2">
        {messages.length === 0 && !isLoading && (
            <div className="text-center text-white/30 mt-20 flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                   <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                </div>
                <p>Spiritu is listening...</p>
            </div>
        )}
        
        {messages.map((m, i) => (
          <div
            key={m.id || `${m.role}-${i}`}
            className={`max-w-[78%] p-3 rounded-xl text-sm leading-relaxed ${
                m.role === "user" 
                ? "ml-auto bg-gradient-to-r from-purple-700 to-purple-500 text-white shadow-lg" 
                : "bg-white/10 text-white border border-white/5"
            }`}
          >
            {m.content}
          </div>
        ))}
        {isLoading && (
            <div className="text-xs text-white/50 ml-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce"></div>
                <span>Spiritu is thinking...</span>
            </div>
        )}
        <div ref={endRef} />
      </div>

      {/* input */}
      <div className="flex gap-2 items-end bg-white/5 p-2 rounded-xl border border-white/5">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask Spiritu..."
          rows={1}
          className="flex-1 p-2 bg-transparent text-white outline-none resize-none placeholder:text-white/30 min-h-[40px] max-h-[120px]"
          style={{ height: 'auto', minHeight: '40px' }}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !input.trim()}
          className="px-4 py-2 h-[40px] rounded-lg bg-amber-300 hover:bg-amber-400 text-indigo-950 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Send
        </button>
      </div>
    </div>
  );
}