'use client';

import React from 'react';
import {
  Rocket,
  Database,
  FileCode,
  HardDrive,
  Cpu,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';

interface SuggestionChipsProps {
  onSelect: (prompt: string) => void;
  variant?: 'starter' | 'followup';
  customFollowUps?: string[];
}

export const STARTER_SUGGESTIONS = [
  {
    category: 'PaaS & فریم‌ورک‌ها',
    icon: Rocket,
    color: 'text-blue-500',
    prompt: 'چگونه پروژه Next.js را روی پلتفرم لیارا مستقر کنم؟',
  },
  {
    category: 'دیتابیس‌ها (DBaaS)',
    icon: Database,
    color: 'text-emerald-500',
    prompt: 'نحوه ساخت دیتابیس PostgreSQL و اتصال امن در شبکه خصوصی لیارا',
  },
  {
    category: 'کانفیگ و liara.json',
    icon: FileCode,
    color: 'text-amber-500',
    prompt: 'برای یک برنامه جنگو (Django) با پورت ۸۰۰۰ فایل liara.json بساز',
  },
  {
    category: 'دیسک و ذخیره‌سازی ابری',
    icon: HardDrive,
    color: 'text-purple-500',
    prompt: 'تفاوت دیسک پایدار و باکت ذخیره‌سازی Object Storage S3 در لیارا چیست؟',
  },
  {
    category: 'محاسبه پلن و هزینه',
    icon: Cpu,
    color: 'text-rose-500',
    prompt: 'برای یک وب‌سایت پروداکشن با ترافیک متوسط چه پلنی پیشنهاد می‌کنی؟',
  },
];

export function SuggestionChips({
  onSelect,
  variant = 'starter',
  customFollowUps,
}: SuggestionChipsProps) {
  if (variant === 'followup' && customFollowUps && customFollowUps.length > 0) {
    return (
      <div className="flex flex-wrap items-center gap-2 mt-3 pt-2">
        <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-primary" />
          اقدامات پیشنهادی بعدی:
        </span>
        {customFollowUps.map((action, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(action)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all font-medium hover:scale-[1.02]"
          >
            <span>{action}</span>
            <ArrowLeft className="w-3 h-3" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3">
      <div className="text-center space-y-1 mb-4">
        <h3 className="text-sm font-bold text-foreground">
          برای شروع سریع، می‌توانید یکی از سوالات زیر را انتخاب کنید:
        </h3>
        <p className="text-xs text-muted-foreground">
          یا سوال و نیاز خود را آزادانه در کادر زیر بنویسید
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {STARTER_SUGGESTIONS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelect(item.prompt)}
              className="group text-right p-3 rounded-xl bg-card hover:bg-muted/60 border border-border/80 hover:border-primary/40 transition-all shadow-sm hover:shadow flex items-start gap-3"
            >
              <div className="p-2 rounded-lg bg-muted/80 group-hover:bg-primary/10 transition-colors shrink-0">
                <Icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-semibold text-muted-foreground block mb-0.5">
                  {item.category}
                </span>
                <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {item.prompt}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
