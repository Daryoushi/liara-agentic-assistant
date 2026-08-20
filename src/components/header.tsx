'use client';

import React from 'react';
import {
  Sparkles,
  FileCode,
  Calculator,
  Activity,
  UserCheck,
  Moon,
  Sun,
  ChevronDown,
} from 'lucide-react';
import { UserProfile } from '@/lib/ai/personalization';
import { AVAILABLE_MODELS } from '@/lib/ai/client';

interface HeaderProps {
  userProfile: UserProfile;
  selectedModel: string;
  onOpenModelSelector: () => void;
  onOpenProfile: () => void;
  onOpenConfigGenerator: () => void;
  onOpenPricing: () => void;
  onOpenMetrics: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export function Header({
  userProfile,
  selectedModel,
  onOpenModelSelector,
  onOpenProfile,
  onOpenConfigGenerator,
  onOpenPricing,
  onOpenMetrics,
  isDarkMode,
  onToggleTheme,
}: HeaderProps) {
  const currentModelObj = AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  const profileLabel = userProfile.framework
    ? `${userProfile.framework}${userProfile.database ? ` + ${userProfile.database}` : ''}`
    : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md transition-colors">
      <div className="container mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 max-w-6xl">
        {/* Brand & Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-500/20">
            L
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-foreground">
                دستیار ایجنتی لیارا
              </h1>
              {/* Clickable Model Selector Badge */}
              <button
                onClick={onOpenModelSelector}
                className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full bg-blue-500/10 hover:bg-blue-500/20 text-primary font-bold border border-primary/25 transition-all shadow-sm group"
                title="کلیک برای تغییر مدل هوش مصنوعی"
              >
                <Sparkles className="w-2.5 h-2.5 group-hover:rotate-12 transition-transform" />
                <span>{currentModelObj.name}</span>
                <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground hidden sm:block">
              مبتنی بر ۳,۲۰۰+ تکه مستندات رسمی و ابزارهای استقرار
            </p>
          </div>
        </div>

        {/* Action Buttons & Utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Mobile Model Selector */}
          <button
            onClick={onOpenModelSelector}
            className="sm:hidden p-2 rounded-xl text-xs font-semibold bg-primary/10 border border-primary/20 text-primary"
            title="تغییر مدل هوش مصنوعی"
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* User Profile Badge (Personalization) */}
          <button
            onClick={onOpenProfile}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              profileLabel
                ? 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20'
                : 'bg-muted/50 border-border hover:bg-muted text-muted-foreground'
            }`}
            title="تنظیمات استک و شخصی‌سازی پاسخ‌ها"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {profileLabel ? `استک: ${profileLabel}` : 'شخصی‌سازی استک'}
            </span>
          </button>

          {/* Config Generator */}
          <button
            onClick={onOpenConfigGenerator}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-muted/50 hover:bg-muted text-foreground border border-border transition-all"
            title="تولید فایل liara.json و داکرفایل"
          >
            <FileCode className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden lg:inline">تولید کانفیگ</span>
          </button>

          {/* Pricing Calculator */}
          <button
            onClick={onOpenPricing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-muted/50 hover:bg-muted text-foreground border border-border transition-all"
            title="محاسبه‌گر مشخصات و هزینه پلن‌ها"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden lg:inline">پلن و هزینه</span>
          </button>

          {/* Metrics & Health */}
          <button
            onClick={onOpenMetrics}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground bg-muted/40 hover:bg-muted border border-border transition-all"
            title="آمار سلامت و مانیتورینگ سیستم"
          >
            <Activity className="w-4 h-4 text-primary" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground bg-muted/40 hover:bg-muted border border-border transition-all"
            title={isDarkMode ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
