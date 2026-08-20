'use client';

import React, { useState } from 'react';
import {
  Search,
  FileCode,
  Calculator,
  CheckSquare,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Cpu,
  HardDrive,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface ToolInvocationProps {
  toolName: string;
  state: 'call' | 'result' | 'partial-call';
  args: any;
  result?: any;
}

export function ToolInvocation({ toolName, state, args, result }: ToolInvocationProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const handleCopy = (filename: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  // Tool 1: Search Docs
  if (toolName === 'searchLiaraDocs') {
    const isRunning = state !== 'result';
    return (
      <div className="my-3 rounded-xl border border-border/80 bg-card/50 overflow-hidden text-xs shadow-sm">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between p-2.5 bg-muted/40 cursor-pointer hover:bg-muted/60 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-blue-500 animate-pulse" />
            <span className="font-medium">
              {isRunning
                ? `در حال جستجوی مستندات لیارا برای: «${args?.query || ''}»...`
                : `جستجوی مستندات برای «${args?.query || ''}» (${result?.count || 0} منبع یافت شد)`}
            </span>
          </div>
          <button className="text-muted-foreground hover:text-foreground">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {isOpen && result?.results && (
          <div className="p-3 space-y-2 border-t border-border/40">
            {result.results.slice(0, 3).map((r: any, idx: number) => (
              <a
                key={idx}
                href={r.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-background/60 hover:bg-primary/5 border border-border/40 hover:border-primary/30 transition-all flex flex-col gap-1 group block"
              >
                <div className="flex items-center justify-between font-semibold text-primary">
                  <span className="flex items-center gap-1 group-hover:underline">
                    {r.pageTitle} &gt; {r.sectionTitle}
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </span>
                  {r.platform && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {r.platform}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2">
                  {r.content}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Tool 2: Config Generator
  if (toolName === 'generateLiaraConfig') {
    const files = result?.files || {};
    return (
      <div className="my-3 rounded-xl border border-border/80 bg-card overflow-hidden text-xs shadow-md">
        <div className="flex items-center justify-between p-2.5 bg-primary/10 border-b border-border/50">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-primary" />
            <span className="font-bold text-foreground">
              فایل‌های پیکربندی آماده استقرار ({args?.platform})
            </span>
          </div>
        </div>

        <div className="p-3 space-y-3">
          {Object.entries(files).map(([fileName, content]: [string, any]) => (
            <div key={fileName} className="rounded-lg border border-border overflow-hidden bg-muted/20">
              <div className="flex items-center justify-between px-3 py-1.5 bg-muted/70 border-b border-border text-[11px]">
                <span className="font-mono font-bold text-foreground">{fileName}</span>
                <button
                  onClick={() => handleCopy(fileName, content)}
                  className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
                >
                  {copiedFile === fileName ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">کپی شد!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی محتوا</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 font-mono text-[11px] overflow-x-auto text-foreground/90 bg-background/80">
                <code>{content}</code>
              </pre>
            </div>
          ))}
          {result?.guideText && (
            <p className="text-xs text-muted-foreground mt-2">{result.guideText}</p>
          )}
        </div>
      </div>
    );
  }

  // Tool 3: Pricing & Hardware Calculator
  if (toolName === 'calculatePlanAndPricing') {
    const plan = result?.recommendedPlan;
    const officialPricingUrl = result?.officialPricingUrl || 'https://liara.ir/pricing/';
    const docsPlansUrl = result?.docsPlansUrl || 'https://docs.liara.ir/paas/details/plans/hardware-plans/';

    return (
      <div className="my-3 rounded-xl border border-border/80 bg-card overflow-hidden text-xs shadow-md">
        <div className="flex items-center justify-between p-2.5 bg-emerald-500/10 border-b border-border/50">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-foreground">
              پلن پیشنهادی و برآورد هزینه لیارا
            </span>
          </div>
          {plan && (
            <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[11px]">
              {plan.name}
            </span>
          )}
        </div>

        {plan && (
          <div className="p-3 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 flex flex-col items-center text-center">
                <Cpu className="w-4 h-4 text-primary mb-1" />
                <span className="text-[10px] text-muted-foreground">پردازنده (CPU)</span>
                <span className="font-bold text-xs">{plan.cpu}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 flex flex-col items-center text-center">
                <Sparkles className="w-4 h-4 text-amber-500 mb-1" />
                <span className="text-[10px] text-muted-foreground">حافظه رم (RAM)</span>
                <span className="font-bold text-xs">{plan.ram}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 flex flex-col items-center text-center">
                <HardDrive className="w-4 h-4 text-blue-500 mb-1" />
                <span className="text-[10px] text-muted-foreground">فضای دیسک SSD</span>
                <span className="font-bold text-xs">{plan.disk}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 flex flex-col items-center text-center">
                <Clock className="w-4 h-4 text-emerald-500 mb-1" />
                <span className="text-[10px] text-muted-foreground">هزینه ماهانه</span>
                <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                  {plan.monthlyPrice.toLocaleString('fa-IR')} تومان
                </span>
              </div>
            </div>
            
            <p className="text-[11px] text-muted-foreground">
              💡 <strong>کاربرد مناسب:</strong> {plan.suitableFor}
            </p>

            {/* Direct Official Links */}
            <div className="pt-2 border-t border-border/50 flex flex-wrap items-center gap-2">
              <a
                href={officialPricingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition-all"
              >
                <span>صفحه محاسبه‌گر قیمت در سایت لیارا</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={docsPlansUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground border border-border text-[11px] font-medium transition-all"
              >
                <span>مستندات مشخصات سخت‌افزاری</span>
                <ExternalLink className="w-3 h-3 text-muted-foreground" />
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Tool 4: Deployment Checklist
  if (toolName === 'generateDeploymentChecklist') {
    const steps = result?.steps || [];
    return (
      <div className="my-3 rounded-xl border border-border/80 bg-card overflow-hidden text-xs shadow-md">
        <div className="flex items-center justify-between p-2.5 bg-blue-500/10 border-b border-border/50">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-blue-500" />
            <span className="font-bold text-foreground">
              {result?.title || 'چک‌لیست استقرار گام‌به‌گام'}
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground">
            {Object.values(completedSteps).filter(Boolean).length} از {steps.length} انجام شده
          </span>
        </div>

        <div className="p-3 space-y-2.5">
          {steps.map((step: any) => {
            const isDone = !!completedSteps[step.id];
            return (
              <div
                key={step.id}
                onClick={() => toggleStep(step.id)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-500/5 border-emerald-500/30 opacity-80'
                    : 'bg-muted/30 border-border hover:bg-muted/50'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div
                    className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border transition-colors shrink-0 ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-muted-foreground/40 bg-background'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" />}
                  </div>
                  <div className="flex-1">
                    <h5 className={`font-bold text-xs ${isDone ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {step.title}
                    </h5>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {step.description}
                    </p>
                    {step.command && (
                      <div className="mt-1.5 p-1.5 rounded bg-background/90 font-mono text-[10px] text-primary border border-border/60">
                        <code>{step.command}</code>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
