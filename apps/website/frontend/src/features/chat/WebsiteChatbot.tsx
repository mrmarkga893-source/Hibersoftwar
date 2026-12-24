'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { useSiteContent } from '@/content/SiteContentContext';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  DEFAULT_JOBS,
  DEVELOPED_SOLUTIONS,
  WHATS_NEW_DEFAULT,
} from '@/content/site';

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  action?: { label: string; href: string };
}

const QUICK_QUESTIONS = [
  'What systems have you built?',
  'Inventory & Cargo systems',
  'How do I become a partner?',
  'Open jobs & careers',
  'Contact & pricing',
];

export function WebsiteChatbot() {
  const { texts, developed, jobs, whatsNew } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hello! I'm Hibret AI Assistant. Ask me about our Inventory, Cargo, E-commerce, or Web Development systems, open jobs, or how to become a partner.",
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const phone = texts.contactPhone || CONTACT_PHONE_DISPLAY;
  const email = texts.contactEmail || CONTACT_EMAIL;
  const liveDeveloped = developed.length > 0 ? developed : DEVELOPED_SOLUTIONS;
  const liveJobs = jobs.length > 0 ? jobs : DEFAULT_JOBS;
  const liveNews = whatsNew.length > 0 ? whatsNew : WHATS_NEW_DEFAULT;

  const generateReply = (
    question: string,
  ): { text: string; action?: { label: string; href: string } } => {
    const q = question.toLowerCase();

    if (/partner|proposal|collaborat|invest/.test(q)) {
      return {
        text: 'You can sign up or sign in to our full-screen Partner Portal to submit your proposal, attach PDFs or images, get instant AI document analysis, and chat with our team once approved.',
        action: { label: 'Open Partner Portal', href: '/partner?mode=signup' },
      };
    }

    if (/job|career|hire|hiring|intern|work with|apply/.test(q)) {
      const titles = liveJobs.map((j) => `• ${j.title} (${j.type})`).join('\n');
      return {
        text: `We currently have ${liveJobs.length} open position(s):\n${titles}\nYou can apply directly in our Careers section.`,
        action: { label: 'View Open Jobs', href: '#join' },
      };
    }

    if (/new|news|update|release|latest|announcement/.test(q)) {
      const latest = liveNews[0];
      return {
        text: latest
          ? `Latest update (${latest.date}): "${latest.title}" — ${latest.summary}`
          : "Check our What's New section for the latest product releases and announcements.",
        action: { label: "See What's New", href: '#whats-new' },
      };
    }

    if (/inventory|stock|warehouse|pharmacy|pos/.test(q)) {
      return {
        text: 'We build multiple Inventory Systems: Retail & Supermarket POS Inventory, Multi-Warehouse Stock Transfers, Pharmacy & Food Expiry Alerts, and ERP-connected purchasing with PostgreSQL & NestJS.',
        action: { label: 'Explore Inventory Systems', href: '#developed' },
      };
    }

    if (/cargo|logistic|shipment|fleet|delivery|track/.test(q)) {
      return {
        text: 'Our Cargo & Logistics Management System handles cargo registration, printable receipts/waybills, dispatch boards, branch-to-branch manifests, and live delivery tracking.',
        action: { label: 'View Cargo System', href: '#developed' },
      };
    }

    if (/ecom|e-com|shop|store|cart|payment/.test(q)) {
      return {
        text: 'We build fast E-commerce Applications with product catalogs, variants, smart carts, local & online payment gateway integration, and merchant admin dashboards.',
        action: { label: 'View E-commerce', href: '#developed' },
      };
    }

    if (/system|built|develop|product|service|web/.test(q)) {
      const names = liveDeveloped.map((d) => `• ${d.title}`).join('\n');
      return {
        text: `Here are our core developed systems:\n${names}\nWe also build custom ERP, hotel/restaurant QR menus, and training programs.`,
        action: { label: 'See What We Developed', href: '#developed' },
      };
    }

    if (/academy|course|learn|train|student/.test(q)) {
      return {
        text: 'Hibret Academy offers hands-on technology courses, AI tools training, database design, payment integration, and internships across Ethiopia.',
        action: { label: 'Explore Academy', href: '#academy' },
      };
    }

    if (/price|cost|budget|contact|call|phone|email|meet|quote|plan/.test(q)) {
      return {
        text: `You can reach our team directly at ${phone} or ${email}, or use our interactive Project Planner to get a tailored estimate in 1 minute.`,
        action: { label: 'Open Project Planner', href: '#planner' },
      };
    }

    return {
      text: `Thanks for asking! Hibret Software Solutions builds custom Inventory Systems, Cargo Management, E-commerce Apps, ERP, and Websites. You can reach us at ${phone} or explore our solutions below.`,
      action: { label: 'Start a Project', href: '#contact' },
    };
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = generateReply(trimmed);
    const botMsg: ChatMsg = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      action: reply.action,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-20 right-5 z-40 flex flex-col items-end gap-3 max-[760px]:bottom-24 max-[760px]:right-4">
      {open ? (
        <div
          className="flex h-[480px] w-[min(92vw,375px)] flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_24px_70px_rgba(14,26,48,0.24)]"
          role="dialog"
          aria-label="Hibret AI Chatbot"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0d152a] via-[#131f42] to-[#2f5bff] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="relative grid size-9 place-items-center rounded-xl bg-white/15 text-white">
                <Icon name="Bot" className="size-5" />
                <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#0d152a] bg-emerald-400" />
              </span>
              <div>
                <div className="text-[0.95rem] font-extrabold leading-tight">
                  Hibret AI Assistant
                </div>
                <div className="text-[0.72rem] text-emerald-300">
                  Online · Instant answers
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="grid size-8 place-items-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
            >
              <Icon name="X" className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="grid flex-1 content-start gap-2.5 overflow-y-auto bg-[#f4f7fc] p-4"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.88rem] leading-snug shadow-2xs ${
                      isUser
                        ? 'rounded-br-xs bg-brand text-white'
                        : 'rounded-bl-xs border border-line bg-white text-ink'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.action ? (
                    msg.action.href.startsWith('/') ? (
                      <Link
                        href={msg.action.href}
                        onClick={() => setOpen(false)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-xl bg-[#eef2ff] px-3 py-1 text-[0.78rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                      >
                        {msg.action.label}
                        <Icon name="ArrowUp" className="size-3.5 rotate-45" />
                      </Link>
                    ) : (
                      <a
                        href={msg.action.href}
                        onClick={() => setOpen(false)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-xl bg-[#eef2ff] px-3 py-1 text-[0.78rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                      >
                        {msg.action.label}
                        <Icon name="ArrowUp" className="size-3.5 rotate-45" />
                      </a>
                    )
                  ) : null}
                </div>
              );
            })}

            {/* Quick Suggestion Chips */}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-brand/25 bg-white px-2.5 py-1 text-[0.74rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-line bg-white px-3 py-2.5"
          >
            <input
              type="text"
              placeholder="Ask about systems, jobs, partners..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-full border border-line bg-[#f8faff] px-3.5 py-2 text-[0.88rem] text-ink outline-none focus:border-brand focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="grid size-9 flex-none place-items-center rounded-full bg-brand text-white transition hover:bg-[#2449d8]"
            >
              <Icon name="Send" className="size-4" />
            </button>
          </form>
        </div>
      ) : null}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Hibret AI Chat' : 'Open Hibret AI Chat'}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2f5bff] to-[#078930] px-4 py-3 text-[0.9rem] font-extrabold text-white shadow-[0_12px_30px_rgba(47,91,255,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(47,91,255,0.45)]"
      >
        <Icon name={open ? 'X' : 'MessageCircle'} className="size-5" />
        <span>{open ? 'Close Chat' : 'Chat with AI'}</span>
      </button>
    </div>
  );
}
