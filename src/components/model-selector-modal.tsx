'use client';

import React from 'react';
import { Sparkles, X, Check, Zap, Cpu, ShieldCheck } from 'lucide-react';
import { AVAILABLE_MODELS } from '@/lib/ai/client';

interface ModelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
}

export function ModelSelectorModal({
  isOpen,
  onClose,
  selectedModel,
  onSelectModel,
}: ModelSelectorModalProps) {
  if (!isOpen) return null;

  const handleSelect = (modelId: string) => {
    onSelectModel(modelId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card text-card-foreground w-full max-w-xl rounded-2xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10 text-primary">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">انتخاب مدل هوش مصنوعی (LLM Provider)</h3>
              <p className="text-[11px] text-muted-foreground">
                می‌توانید مدل پردازش پاسخ‌ها را بر اساس نیاز خود تغییر دهید
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Models List */}
        <div className="p-4 space-y-2.5 max-h-[70vh] overflow-y-auto text-xs">
          {AVAILABLE_MODELS.map((m) => {
            const isSelected = m.id === selectedModel;
            return (
              <div
                key={m.id}
                onClick={() => handleSelect(m.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-primary/10 border-primary shadow-sm'
                    : 'bg-muted/30 border-border hover:bg-muted/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">
                      {m.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">
                      {m.provider}
                    </span>
                    {m.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        m.badge === 'پیشنهادی'
                          ? 'bg-blue-500/15 text-primary border border-primary/30'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {m.badge}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {m.description}
                </p>

                <div className="mt-2.5 pt-2 border-t border-border/40 flex items-center gap-4 text-[10px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    سرعت: <strong className="text-foreground">{m.speed}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    هزینه توکن: <strong className="text-foreground">{m.cost}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border bg-muted/20 text-xs">
          <span className="text-[11px] text-muted-foreground">
            همه مدل‌ها از طریق پل ارتباطی AvalAI پشتیبانی می‌شوند.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs bg-muted hover:bg-muted/80 font-semibold transition-colors"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
}
