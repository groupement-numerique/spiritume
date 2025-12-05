import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";

export default function HealerChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const chatEndRef = useRef(null);

  // 💡 Correct agent name
  const AGENT_NAME = "healer";

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Initialize Base44 Agent Connection
  useEffect(() => {
    let unsubscribe;
    
    const initChat = async () => {
      try {
        // Create or get conversation
        const conversation = await base44.agents.createConversation({
          agent_name: AGENT_NAME,
          metadata: { name: "Healer Session" }
        });
        setConversationId(conversation.id);

        // Subscribe to real-time updates
        unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
          if (data && data.messages) {
            setMessages(data.messages);
            
            // Check if the latest message is from assistant to stop loading state
            const lastMsg = data.messages[data.messages.length - 1];
            if (lastMsg && lastMsg.role === 'assistant') {
              setIsLoading(false);
            }
          }
        });
      } catch (err) {
        console.error("Failed to connect to agent:", err);
        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: "I'm having trouble connecting to the spiritual plane right now. Please try refreshing the page." 
        }]);
      }
    };

    initChat();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !conversationId) return;

    const userMessage = {
      role: "user",
      content: input,
    };

    // Clear input immediately
    setInput("");
    setIsLoading(true);

    try {
      // Send message to Base44 agent
      await base44.agents.addMessage(conversationId, {
        role: "user",
        content: userMessage.content,
      });
      
      // Note: We rely on the subscription above to update the messages list
      // including the user's message and the AI's eventual response
    } catch (error) {
      console.error("Error sending message:", error);
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Hmm… something went wrong. Try again in a moment.",
        },
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="w-full h-[500px] bg-white bg-opacity-10 p-4 rounded-2xl flex flex-col">
      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {messages.length === 0 && (
             <div className="text-center text-white/50 mt-20">
                <p>Spiritu is listening...</p>
            </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-3 rounded-xl max-w-[80%] text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-indigo-500 text-white self-end"
                : "bg-white/20 text-white self-start"
            }`}
          >
            {msg.content}
          </div>
        ))}

        {isLoading && (
          <div className="text-white text-sm opacity-70 animate-pulse">
            Spiritu is listening…
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className="flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Speak your heart…"
          className="flex-1 p-3 rounded-xl bg-white/20 text-white placeholder-slate-300 outline-none focus:bg-white/30 transition-colors"
          disabled={!conversationId}
        />

        <button
          onClick={sendMessage}
          disabled={!input.trim() || !conversationId}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  );
}