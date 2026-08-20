'use client';

import React, { useState } from 'react';
import { Calculator, X, Cpu, HardDrive, Sparkles, Check, Info } from 'lucide-react';

interface PricingCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onAskAboutPlan?: (planQuery: string) => void;
}

const PLANS_DATA = [
  { id: 'g1-small', name: 'g1-small', ramMB: 512, ram: '512 MB', cpu: '0.5 Core', disk: '10 GB', hourly: 130, monthly: 95000, suitable: 'پروژه‌های آزمایشی، تست و بات‌های سبک' },
  { id: 'g1-medium', name: 'g1-medium', ramMB: 1024, ram: '1 GB', cpu: '1.0 Core', disk: '20 GB', hourly: 260, monthly: 190000, suitable: 'برنامه‌های استاندارد، MVP و وب‌سایت‌های وردپرسی' },
  { id: 'g1-standard', name: 'g1-standard', ramMB: 2048, ram: '2 GB', cpu: '2.0 Core', disk: '40 GB', hourly: 520, monthly: 380000, suitable: 'برنامه‌های Next.js و Django پروداکشن با ترافیک متوسط' },
  { id: 'g1-pro', name: 'g1-pro', ramMB: 4096, ram: '4 GB', cpu: '2.0 Core', disk: '60 GB', hourly: 990, monthly: 720000, suitable: 'فروشگاه‌های آنلاین و پایگاه داده‌های متوسط' },
  { id: 'g1-ultra', name: 'g1-ultra', ramMB: 8192, ram: '8 GB', cpu: '4.0 Core', disk: '100 GB', hourly: 1950, monthly: 1420000, suitable: 'سیستم‌های با بار پردازشی و دیتابیس‌های حجیم' },
];

export function PricingCalculator({
  isOpen,
  onClose,
  onAskAboutPlan,
}: PricingCalculatorProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>('g1-standard');
  const [isDatabase, setIsDatabase] = useState<boolean>(false);
  const [selectedDb, setSelectedDb] = useState<string>('PostgreSQL');

  if (!isOpen) return null;

  const currentPlan = PLANS_DATA.find((p) => p.id === selectedPlanId) || PLANS_DATA[2];

  const handleConsultAgent = () => {
    const query = `آیا پلن ${currentPlan.name} با رم ${currentPlan.ram} و پردازنده ${currentPlan.cpu} برای ${isDatabase ? `دیتابیس ${selectedDb}` : 'برنامه من'} مناسب است؟`;
    if (onAskAboutPlan) {
      onAskAboutPlan(query);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card text-card-foreground w-full max-w-xl rounded-2xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">محاسبه‌گر مشخصات و هزینه پلن‌های لیارا</h3>
              <p className="text-[11px] text-muted-foreground">
                برآورد هزینه و مقایسه سخت‌افزار پلن‌های PaaS و دیتابیس‌های ابری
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

        {/* Content */}
        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
          {/* Service Type Selection */}
          <div className="flex rounded-xl p-1 bg-muted/50 border border-border">
            <button
              onClick={() => setIsDatabase(false)}
              className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${
                !isDatabase ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'
              }`}
            >
              برنامه‌ها (PaaS)
            </button>
            <button
              onClick={() => setIsDatabase(true)}
              className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${
                isDatabase ? 'bg-background shadow-sm text-emerald-500' : 'text-muted-foreground'
              }`}
            >
              دیتابیس‌ها (DBaaS)
            </button>
          </div>

          {isDatabase && (
            <div className="space-y-1.5">
              <span className="font-semibold block text-foreground">نوع دیتابیس:</span>
              <div className="flex flex-wrap gap-1.5">
                {['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'MariaDB'].map((db) => (
                  <button
                    key={db}
                    onClick={() => setSelectedDb(db)}
                    className={`px-3 py-1 rounded-lg border text-xs font-medium transition-all ${
                      selectedDb === db
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-muted/40 border-border hover:bg-muted'
                    }`}
                  >
                    {db}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Plan Cards */}
          <div className="space-y-2">
            <span className="font-semibold block text-foreground">انتخاب پلن منابع:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PLANS_DATA.map((p) => {
                const isSelected = p.id === selectedPlanId;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlanId(p.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-primary/5 border-primary shadow-sm ring-1 ring-primary/40'
                        : 'bg-muted/30 border-border hover:bg-muted/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono font-bold text-xs text-foreground">
                        {p.name}
                      </span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground space-y-1">
                      <div className="flex items-center gap-2">
                        <span>رم: <strong className="text-foreground font-mono" dir="ltr">{p.ram}</strong></span>
                        <span>•</span>
                        <span>پردازنده: <strong className="text-foreground font-mono" dir="ltr">{p.cpu}</strong></span>
                      </div>
                      <div>
                        دیسک: <strong className="text-foreground font-mono" dir="ltr">{p.disk} SSD</strong>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-border/50 flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">ماهانه:</span>
                      <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400 font-mono" dir="ltr">
                        {p.monthly.toLocaleString('fa-IR')} تومان
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Plan Details */}
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-xs text-foreground">
              <Info className="w-4 h-4 text-primary" />
              <span>کاربرد پیشنهادی پلن {currentPlan.name}:</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {currentPlan.suitable}
            </p>
            <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              💡 هزینه به صورت ساعتی (Pay As You Go) محاسبه می‌شود ({currentPlan.hourly} تومان/ساعت).
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-4 border-t border-border bg-muted/20">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs border border-border hover:bg-muted transition-colors"
          >
            بستن
          </button>
          <button
            onClick={handleConsultAgent}
            className="px-4 py-2 rounded-xl text-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-bold shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            مشاوره هوشمند با دستیار
          </button>
        </div>
      </div>
    </div>
  );
}
