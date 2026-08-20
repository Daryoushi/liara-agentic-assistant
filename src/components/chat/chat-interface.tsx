'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { Bot, Sparkles, RefreshCw, Trash2, ArrowDown } from 'lucide-react';
import { ChatMessage } from './chat-message';
import { ChatInput } from './chat-input';
import { SuggestionChips } from './suggestion-chips';
import { UserProfile } from '@/lib/ai/personalization';
import { AVAILABLE_MODELS } from '@/lib/ai/client';

interface ChatInterfaceProps {
  userProfile: UserProfile;
  selectedModel: string;
  onOpenModelSelector: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenPricing: () => void;
  onOpenConfig: () => void;
  externalQuery?: string | null;
  onClearExternalQuery?: () => void;
}

export function ChatInterface({
  userProfile,
  selectedModel,
  onOpenModelSelector,
  onUpdateProfile,
  onOpenPricing,
  onOpenConfig,
  externalQuery,
  onClearExternalQuery,
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentModelObj = AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    stop,
    reload,
    setMessages,
    setInput,
    append,
  } = useChat({
    api: '/api/chat',
    body: {
      userProfile,
      model: selectedModel,
    },
    onResponse: (response) => {
      const profileHeader = response.headers.get('X-User-Profile');
      if (profileHeader) {
        try {
          const parsed = JSON.parse(decodeURIComponent(profileHeader));
          onUpdateProfile(parsed);
        } catch {
          // ignore
        }
      }
    },
  });

  // Handle external queries (e.g. from PricingCalculator modal)
  useEffect(() => {
    if (externalQuery) {
      append({
        role: 'user',
        content: externalQuery,
      });
      if (onClearExternalQuery) {
        onClearExternalQuery();
      }
    }
  }, [externalQuery, append, onClearExternalQuery]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSelectSuggestion = (promptText: string) => {
    append({
      role: 'user',
      content: promptText,
    });
  };

  const handleFrameworkFilter = (framework: string) => {
    setInput(`چگونه پروژه ${framework} را روی لیارا مستقر کنم؟`);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const lastAssistantMessage = messages
    .filter((m) => m.role === 'assistant')
    .slice(-1)[0];

  const followUpActions: string[] = [];
  if (lastAssistantMessage && !isLoading) {
    if (userProfile.framework && !lastAssistantMessage.content.includes('liara.json')) {
      followUpActions.push(`تولید فایل liara.json برای ${userProfile.framework}`);
    }
    if (userProfile.database && !lastAssistantMessage.content.includes('شبکه خصوصی')) {
      followUpActions.push(`نحوه اتصال به دیتابیس ${userProfile.database}`);
    }
    if (!lastAssistantMessage.content.includes('چک‌لیست')) {
      followUpActions.push('ارائه چک‌لیست کامل استقرار گام‌به‌گام');
    }
    followUpActions.push('محاسبه مشخصات پلن و هزینه ماهانه');
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full px-2 sm:px-4">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 pl-1 no-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center py-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-xl shadow-blue-500/25">
              <Bot className="w-9 h-9" />
            </div>

            <div className="space-y-2 max-w-md">
              <h2 className="text-xl font-black tracking-tight text-foreground">
                سلام! دستیار هوشمند لیارا در خدمت شماست
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                پاسخ‌گویی به سوالات، تولید خودکار فایل‌های کانفیگ، محاسبه هزینه‌ها و ارائه راهنمای گام‌به‌گام استقرار بر بستر ابر لیارا
              </p>
              <button
                onClick={onOpenModelSelector}
                className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-muted/80 hover:bg-muted text-foreground border border-border transition-all"
              >
                <span>مدل فعال: <strong>{currentModelObj.name}</strong></span>
                <span className="text-primary font-bold">(تغییر مدل)</span>
              </button>
            </div>

            {/* Starter Suggestion Grid */}
            <div className="w-full pt-2">
              <SuggestionChips onSelect={handleSelectSuggestion} variant="starter" />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Header controls inside chat */}
            <div className="flex items-center justify-between pb-2 border-b border-border/40 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  مکالمه فعال با دستیار ایجنتی
                </span>
                <button
                  onClick={onOpenModelSelector}
                  className="px-2 py-0.5 rounded-md bg-muted/60 hover:bg-muted text-foreground text-[10px] font-mono border border-border"
                  title="تغییر مدل"
                >
                  {currentModelObj.name}
                </button>
              </div>
              <button
                onClick={handleClearChat}
                className="flex items-center gap-1 hover:text-destructive transition-colors p-1 rounded hover:bg-muted"
                title="پاک کردن پیام‌ها"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>شروع گفتگوی جدید</span>
              </button>
            </div>

            {/* Render all messages */}
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id}
                message={message}
                isLatest={index === messages.length - 1}
              />
            ))}

            {/* Loading / Thinking indicator */}
            {isLoading && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-card/60 border border-border/60 text-xs text-muted-foreground animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-foreground">
                    دستیار در حال بررسی مستندات و پردازش درخواست شما با {currentModelObj.name} است...
                  </span>
                  <p className="text-[10px] text-muted-foreground">
                    اجرای الگوریتم جستجوی هایبرید (BM25 + Semantic) بر روی ۳,۲۰۰+ تکه مستندات لیارا
                  </p>
                </div>
              </div>
            )}

            {/* Follow-up Action Chips */}
            {!isLoading && followUpActions.length > 0 && (
              <div className="pr-12">
                <SuggestionChips
                  onSelect={handleSelectSuggestion}
                  variant="followup"
                  customFollowUps={followUpActions.slice(0, 3)}
                />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form Bar */}
      <div className="pt-2 pb-3 bg-gradient-to-t from-background via-background to-transparent">
        <ChatInput
          input={input}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          stop={stop}
          onFrameworkFilter={handleFrameworkFilter}
        />
      </div>
    </div>
  );
}
