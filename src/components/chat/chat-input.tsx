'use client';

import React, { useRef, useEffect } from 'react';
import { Send, Square, Sparkles, Layers } from 'lucide-react';

interface ChatInputProps {
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  stop: () => void;
  onFrameworkFilter?: (framework: string) => void;
}

const QUICK_TAGS = ['Next.js', 'Django', 'Laravel', 'PostgreSQL', 'Docker', 'Object Storage'];

export function ChatInput({
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
  stop,
  onFrameworkFilter,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        const fakeEvent = { preventDefault: () => {} } as React.FormEvent<HTMLFormElement>;
        handleSubmit(fakeEvent);
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-2">
      {/* Quick framework/topic tags */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        <span className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0 font-medium">
          <Layers className="w-3 h-3 text-primary" />
          تگ‌های سریع:
        </span>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onFrameworkFilter && onFrameworkFilter(tag)}
            className="px-2.5 py-0.5 rounded-full bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground text-[11px] font-medium border border-border/60 transition-colors shrink-0"
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSubmit}
        className="relative rounded-2xl border border-border/80 bg-card shadow-lg focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 transition-all overflow-hidden"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="هر سوالی درباره استقرار، دیتابیس، کانفیگ یا سرویس‌های لیارا دارید بپرسید... (Shift+Enter برای خط جدید)"
          rows={1}
          className="w-full resize-none bg-transparent px-4 py-3.5 pr-4 pl-14 text-xs md:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[50px] max-h-[180px] leading-relaxed"
        />

        <div className="absolute left-2.5 bottom-2.5 flex items-center gap-1.5">
          {isLoading ? (
            <button
              type="button"
              onClick={stop}
              className="p-2 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors shadow-sm"
              title="توقف تولید پاسخ"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:hover:bg-primary transition-all shadow-sm shadow-primary/25 disabled:shadow-none"
              title="ارسال پیام"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground px-2">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-primary" />
          مجهز به جستجوی ترکیبی مستندات رسمی و ابزارهای ایجنتی
        </span>
        <span>Enter برای ارسال • Shift+Enter برای خط جدید</span>
      </div>
    </div>
  );
}
