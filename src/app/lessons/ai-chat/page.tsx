'use client';

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { supabase } from "../../../lib/supabase";
import { Send, Bot, ArrowLeft, Loader2, Mic, Volume2, VolumeX } from "lucide-react";

type ChatMessage = { id: number; sender: "ai" | "user"; text: string };

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

export default function AIChatLesson() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "ai",
      text: "Hello! I am your AI English Tutor. Let's practice English. Tell me about yourself or ask me anything!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showXpAlert, setShowXpAlert] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // የመልዕክት መለያዎች ልዩ እንዲሆኑ ቆጣሪ (ከDate.now() ጋር እንዳይጋጩ)
  const nextIdRef = useRef(2);

  // ─── ድምጽ (ነጻ የአሳሽ ችሎታ) ───
  const [listening, setListening] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const W = window as any;
    setVoiceOk(!!(W.SpeechRecognition || W.webkitSpeechRecognition));
  }, []);

  // ገጽ ሲወጣ ማይክሮፎኑና ድምጹ ይቆማሉ
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort?.();
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // መልስ ሲመጣ በድምጽ ያነብበዋል (ከነቃ ብቻ)
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!autoSpeak || !last || last.sender !== "ai" || !window.speechSynthesis) return;
    const plain = String(last.text).replace(/[*_#`>~]/g, " ").replace(/\s+/g, " ").trim();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(plain));
  }, [messages, autoSpeak]);

  const toggleMic = () => {
    const W = window as any;
    const SR = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!SR) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev: any) => {
      const t: string = ev.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " : "") + t);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userText = input.trim();
    const userMessage: ChatMessage = { id: nextIdRef.current++, sender: "user", text: userText };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch");
      }

      const aiMessage: ChatMessage = { id: nextIdRef.current++, sender: "ai", text: data.reply };
      setMessages((prev) => [...prev, aiMessage]);

      // XP የሚሰጠው በ server ነው (daily cap ጋር) — ሲሰጥ ብቻ ማሳወቂያ ይታያል
      if (data.xp?.awarded) {
        setShowXpAlert(true);
        setTimeout(() => setShowXpAlert(false), 3000);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { id: nextIdRef.current++, sender: "ai", text: "የግንኙነት ችግር አጋጥሟል። እባክህ መስመርህን አረጋግጠህ እንደገና ሞክር።" },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="relative flex h-[calc(100dvh-5rem)] flex-col overflow-hidden bg-canvas font-sans text-white">
      {showXpAlert && (
        <div
          role="status"
          className="fixed left-1/2 top-24 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/50 bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(245,158,11,0.4)] animate-bounce motion-reduce:animate-none"
        >
          <span>+5 XP አግኝተዋል!</span>
          <span className="text-lg" aria-hidden="true">🎉</span>
        </div>
      )}

      {/* የቻት መድረክ — አዲስ መልዕክቶች ለስክሪን አንባቢ ይታወቃሉ */}
      <main
        role="log"
        aria-live="polite"
        aria-label="ውይይት"
        className="mx-auto w-full max-w-3xl flex-1 space-y-6 overflow-y-auto scroll-smooth p-4 md:p-6"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            {msg.sender === "ai" && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-success/30 bg-success-soft" aria-hidden="true">
                <Bot className="h-4 w-4 text-emerald-400" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm sm:max-w-[75%] ${
                msg.sender === "user"
                  ? "rounded-br-sm bg-accent text-white"
                  : "rounded-bl-sm border border-white/10 bg-raised text-slate-200"
              }`}
            >
              <ReactMarkdown
                className="space-y-3 break-words"
                components={{
                  strong: ({ node, ...props }) => (
                    <strong className={`${msg.sender === "ai" ? "text-emerald-400" : "text-white"} font-bold`} {...props} />
                  ),
                  ul: ({ node, ...props }) => <ul className="my-2 block list-disc space-y-1.5 pl-5 marker:text-emerald-500" {...props} />,
                  ol: ({ node, ...props }) => <ol className="my-2 block list-decimal space-y-1.5 pl-5 marker:text-emerald-500" {...props} />,
                  li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                  p: ({ node, ...props }) => <p className="mb-0 whitespace-pre-wrap" {...props} />,
                  code: ({ node, ...props }) => <code className="rounded bg-inset px-1.5 py-0.5 font-mono text-sm text-emerald-300" {...props} />,
                }}
              >
                {msg.text}
              </ReactMarkdown>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex animate-in fade-in justify-start gap-3 duration-300">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-success/30 bg-success-soft" aria-hidden="true">
              <Bot className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-raised px-5 py-4">
              <span className="sr-only">አስተማሪዎ እየመረመረ ነው</span>
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500/60 motion-reduce:animate-none" aria-hidden="true" />
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500/60 delay-150 motion-reduce:animate-none" aria-hidden="true" />
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500/60 delay-300 motion-reduce:animate-none" aria-hidden="true" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-2" />
      </main>

      {/* የፅሁፍ መፃፊያ — ከታች ያለው የሞባይል ናቭ እንዳይሸፍነው ቦታ ይያዛል */}
      <div className="z-10 mb-20 w-full shrink-0 border-t border-white/10 bg-overlay/95 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl md:mb-0">
        <div className="mx-auto max-w-3xl p-3 md:p-4">
          <form
            onSubmit={handleSendMessage}
            className="relative flex items-end gap-2 rounded-3xl border border-white/10 bg-inset/80 p-1.5 transition-all duration-300 focus-within:border-accent/50 focus-within:ring-2 focus-within:ring-accent/30"
          >
            {voiceOk && (
              <button
                type="button"
                onClick={toggleMic}
                aria-label={listening ? "ማዳመጥ አቁም" : "በድምጽ ጻፍ"}
                aria-pressed={listening}
                className={`mb-1.5 ml-1.5 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full transition-all ${FOCUS} ${
                  listening ? "animate-pulse bg-danger text-white motion-reduce:animate-none" : "bg-white/10 text-slate-300 hover:bg-white/15"
                }`}
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoSpeak((v) => !v)}
              aria-pressed={autoSpeak}
              aria-label="መልሱን በድምጽ ስማ"
              className={`mb-1.5 ml-1 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full transition-all ${FOCUS} ${
                autoSpeak ? "bg-success text-white" : "bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              {autoSpeak ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            </button>
            <label htmlFor="chat-input" className="sr-only">መልዕክትዎን ይጻፉ</label>
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTyping ? "አስተማሪዎ እየመረመረ ነው…" : "እዚህ ጋር ይጻፉ…"}
              className="w-full bg-transparent py-3.5 pl-4 pr-12 text-[15px] text-white placeholder-slate-400 transition-all focus:outline-none disabled:opacity-50"
              disabled={isTyping}
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              aria-label="ላክ"
              className={`absolute bottom-2.5 right-2.5 flex h-[38px] w-[38px] items-center justify-center rounded-full bg-accent text-white shadow-md transition-all duration-200 hover:bg-accent-hover active:scale-90 disabled:bg-white/10 disabled:text-slate-400 disabled:shadow-none ${FOCUS}`}
            >
              {isTyping ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />
              ) : (
                <Send className="ml-0.5 h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
