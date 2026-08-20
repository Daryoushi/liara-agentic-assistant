'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from 'ai';
import { Bot, User, Copy, Check, Sparkles, ExternalLink } from 'lucide-react';
import { ToolInvocation } from './tool-invocation';
import { SourceCitation } from './source-citation';

interface ChatMessageProps {
  message: Message;
  isLatest?: boolean;
}

// URL normalizer to fix common hallucinated URLs
function normalizeLiaraUrl(url: string): string {
  if (!url) return url;
  if (url.includes('docs.liara.ir/pricing') || url === 'https://docs.liara.ir/pricing') {
    return 'https://liara.ir/pricing/';
  }
  if (url.includes('docs.liara.ir/plans') || url === 'https://docs.liara.ir/plans') {
    return 'https://docs.liara.ir/paas/details/plans/hardware-plans/';
  }
  return url;
}

export function ChatMessage({ message, isLatest }: ChatMessageProps) {
  const isAssistant = message.role === 'assistant';
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Extract source citations from tool invocations or markdown links
  const citations: Array<{ title: string; url: string; platform?: string }> = [];
  
  if (message.toolInvocations) {
    for (const inv of message.toolInvocations) {
      if (inv.toolName === 'searchLiaraDocs' && inv.state === 'result' && inv.result?.results) {
        for (const r of inv.result.results) {
          if (r.pageUrl) {
            citations.push({
              title: `${r.pageTitle}${r.sectionTitle !== r.pageTitle ? ` > ${r.sectionTitle}` : ''}`,
              url: normalizeLiaraUrl(r.pageUrl),
              platform: r.platform,
            });
          }
        }
      }
      if (inv.toolName === 'calculatePlanAndPricing' && inv.state === 'result') {
        citations.push({
          title: 'محاسبه‌گر و قیمت‌گذاری در وب‌سایت لیارا',
          url: 'https://liara.ir/pricing/',
        });
        citations.push({
          title: 'مستندات پلن‌های سخت‌افزاری',
          url: 'https://docs.liara.ir/paas/details/plans/hardware-plans/',
        });
      }
    }
  }

  // Also parse any [عنوان](https://...) in markdown
  const urlRegex = /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g;
  let match;
  while ((match = urlRegex.exec(message.content)) !== null) {
    citations.push({
      title: match[1],
      url: normalizeLiaraUrl(match[2]),
    });
  }

  return (
    <div
      className={`group relative flex gap-3 p-4 md:p-5 rounded-2xl transition-all ${
        isAssistant
          ? 'bg-card/70 border border-border/70 shadow-sm'
          : 'bg-primary/5 border border-primary/10'
      }`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
          isAssistant
            ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/20'
            : 'bg-secondary text-secondary-foreground'
        }`}
      >
        {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-foreground">
              {isAssistant ? 'دستیار ایجنتی لیارا' : 'شما'}
            </span>
          </div>
        </div>

        {/* Tool Invocations */}
        {message.toolInvocations && message.toolInvocations.length > 0 && (
          <div className="space-y-2 my-2">
            {message.toolInvocations.map((toolInv) => (
              <ToolInvocation
                key={toolInv.toolCallId}
                toolName={toolInv.toolName}
                state={toolInv.state}
                args={toolInv.args}
                result={toolInv.state === 'result' ? toolInv.result : undefined}
              />
            ))}
          </div>
        )}

        {/* Text Message Content */}
        {message.content && (
          <div className="prose dark:prose-invert max-w-none text-xs md:text-sm leading-relaxed text-foreground/90 font-normal">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
                a: ({ href, children }) => {
                  const safeHref = normalizeLiaraUrl(href || '');
                  return (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <span>{children}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  );
                },
                ul: ({ children }) => <ul className="list-disc pr-5 mb-2.5 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pr-5 mb-2.5 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="leading-normal">{children}</li>,
                h1: ({ children }) => <h1 className="text-base md:text-lg font-bold mb-2 text-foreground">{children}</h1>,
                h2: ({ children }) => <h2 className="text-sm md:text-base font-bold mb-2 text-foreground">{children}</h2>,
                h3: ({ children }) => <h3 className="text-xs md:text-sm font-bold mb-1.5 text-foreground">{children}</h3>,
                blockquote: ({ children }) => (
                  <blockquote className="border-r-4 border-primary/50 pr-3 py-1 my-2 bg-muted/40 rounded-l text-xs italic text-muted-foreground">
                    {children}
                  </blockquote>
                ),
                code: ({ node, className, children, ...props }) => {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');
                  const isInline = !match && !codeString.includes('\n');

                  if (isInline) {
                    return (
                      <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-[11px] text-primary border border-border/50 font-semibold" {...props}>
                        {children}
                      </code>
                    );
                  }

                  const lang = match ? match[1] : 'bash';

                  return (
                    <div className="relative my-3 rounded-xl border border-border overflow-hidden bg-muted/20">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-muted/80 border-b border-border text-[11px]">
                        <span className="font-mono text-[10px] text-muted-foreground uppercase font-bold">
                          {lang}
                        </span>
                        <button
                          onClick={() => handleCopyCode(codeString)}
                          className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-[10px]"
                        >
                          {copiedCode === codeString ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-500">کپی شد!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>کپی کد</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3.5 font-mono text-xs overflow-x-auto bg-background/90 text-foreground leading-normal">
                        <code>{codeString}</code>
                      </pre>
                    </div>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Citations */}
        {isAssistant && citations.length > 0 && (
          <SourceCitation sources={citations} />
        )}
      </div>
    </div>
  );
}
