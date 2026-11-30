import React, { useEffect, useRef, useState } from 'react';

export default function HealerChat() {
  const AGENT_ID = 'healer';
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const convRef = useRef(null);
  const subRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!window.base44 || !window.base44.agents) {
          setMessages([{ role: 'assistant', content: 'The Spiritu healer chat is coming soon. Thank you for your patience.' }]);
          return;
        }
        const conv = await window.base44.agents.createConversation({ agent: AGENT_ID });
        convRef.current = conv;

        subRef.current = await window.base44.agents.subscribeToConversation({
          conversationId: conv.id,
          onMessage: (msg) => {
            setMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, { role: msg.role, content: msg.content, id: msg.id }];
            });
          },
          onError: (err) => {
            console.error('subscribe error', err);
            setMessages((prev) => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }]);
          }
        });
      } catch (err) {
        console.error('init error', err);
        setMessages((prev) => [...prev, { role: 'assistant', content: 'Unable to start conversation. Check console.' }]);
      }
    })();

    return () => { if (subRef.current && subRef.current.unsubscribe) try { subRef.current.unsubscribe(); } catch (e) {} };
  }, []);

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text, id: `u-${Date.now()}` }]);
    setIsLoading(true);

    try {
      if (!convRef.current) convRef.current = await window.base44.agents.createConversation({ agent: AGENT_ID });
      await window.base44.agents.addMessage({ conversationId: convRef.current.id, message: { role: 'user', content: text } });
      // agent's reply will arrive via subscription
    } catch (e) {
      console.error('send error', e);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Hmm… something went wrong. Check console for details.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-[520px] flex flex-col bg-indigo-950 p-4 rounded-2xl">
      <div className="flex-1 overflow-y-auto space-y-3 mb-3">
        {messages.map((m) => (
          <div key={m.id || JSON.stringify(m)} className={`max-w-[78%] p-3 rounded-xl ${m.role === 'user' ? 'ml-auto bg-gradient-to-r from-purple-700 to-purple-400 text-black' : 'bg-white/10 text-white'}`}>
            {m.content}
          </div>
        ))}
        {isLoading && <div className="text-sm text-white opacity-70">Spiritu is listening…</div>}
        <div ref={endRef} />
      </div>

      <div className="flex gap-2 items-center">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Spiritu…" rows={1} className="flex-1 p-3 rounded-lg resize-none bg-white/5 text-white outline-none" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button onClick={send} disabled={isLoading} className="px-4 py-2 rounded-full bg-amber-300 text-indigo-900 font-semibold disabled:opacity-60">Send</button>
      </div>
    </div>
  );
}
