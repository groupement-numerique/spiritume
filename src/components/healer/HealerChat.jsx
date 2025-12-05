import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";

export default function HealerChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [error, setError] = useState(null);
  const chatEndRef = useRef(null);

  // AUTO-SCROLL
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Initialize Base44 Agent Conversation
  useEffect(() => {
    let unsubscribe;
    
    const initChat = async () => {
      try {
        // Create or get conversation with the 'healer' agent
        const conversation = await base44.agents.createConversation({
          agent_name: "healer",
          metadata: { name: "Healer Session" }
        });
        setConversationId(conversation.id);

        // Subscribe to real-time updates
        unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
          if (data.messages) {
            setMessages(data.messages);
            // If the last message is from assistant, we're done loading
            const lastMsg = data.messages[data.messages.length - 1];
            if (lastMsg && lastMsg.role === 'assistant') {
                setIsLoading(false);
            }
          }
        });
      } catch (err) {
        console.error("Failed to init chat:", err);
        setError("Unable to connect to the Spiritu Healer.");
      }
    };

    initChat();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);
  
  const sendMessage = async () => {
    if (!input.trim() || !conversationId) return;

    // Optimistic update isn't strictly needed with subscription, 
    // but we clear input immediately
    const text = input;
    setInput("");
    setIsLoading(true);

    try {
      // Send to Base44 Agent
      await base44.agents.addMessage(conversationId, {
        role: "user",
        content: text,
      });
      // Response will come via the subscription in useEffect
    } catch (err) {
      console.error("AI error:", err);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="w-full h-[500px] bg-white bg-opacity-10 p-4 rounded-2xl flex flex-col backdrop-blur-sm border border-white/10">
      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {error && (
            <div className="p-3 bg-red-500/20 text-red-200 text-sm rounded-lg text-center mx-4 mt-4">
                {error}
            </div>
        )}

        {!error && messages.length === 0 && (
            <div className="text-center text-white/50 mt-20">
                <p>Spiritu is listening...</p>
            </div>
        )}
        
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-3 rounded-xl max-w-[80%] text-sm leading-relaxed ${
              m.role === "user"
                ? "bg-indigo-600 text-white self-end ml-auto"
                : "bg-white/10 text-white self-start"
            }`}
          >
            {m.content}
          </div>
        ))}

        {isLoading && (
          <div className="text-white opacity-70 text-sm animate-pulse flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
            <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100" />
            <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200" />
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* INPUT BAR */}
      <div className="flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Speak your heart…"
          className="flex-1 p-3 rounded-xl bg-white/10 text-white placeholder-slate-400 outline-none focus:bg-white/20 transition-colors"
          disabled={!conversationId}
        />

        <button
          onClick={sendMessage}
          disabled={!input.trim() || !conversationId}
          className="px-4 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          Send
        </button>
      </div>
    </div>
  );
}