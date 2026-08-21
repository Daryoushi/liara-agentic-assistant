'use client';

import React, { useState, useEffect } from 'react';
import { User, Sparkles, Check, Settings2, X, Trash2 } from 'lucide-react';
import { UserProfile } from '@/lib/ai/personalization';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

const FRAMEWORKS = ['Next.js', 'Django', 'Laravel', 'React', 'Vue.js', 'FastAPI', 'Node.js', 'Docker', 'PHP', 'Python'];
const DATABASES = ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'MariaDB', 'Elasticsearch'];
const EXPERIENCE_LEVELS: Array<{ id: 'beginner' | 'intermediate' | 'expert'; label: string }> = [
  { id: 'beginner', label: 'مبتدی (توضیحات ساده و گام‌به‌گام)' },
  { id: 'intermediate', label: 'متوسط (نکات استاندارد)' },
  { id: 'expert', label: 'حرفه‌ای (مختصر و متمرکز بر معماری)' },
];
const DEPLOYMENT_METHODS: Array<{ id: 'cli' | 'console' | 'dockerfile'; label: string }> = [
  { id: 'cli', label: 'ابزار Liara CLI' },
  { id: 'console', label: 'کنسول وب لیارا' },
  { id: 'dockerfile', label: 'استقرار سفارشی داکر' },
];

export function UserProfileModal({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
}: UserProfileModalProps) {
  const [formData, setFormData] = useState<UserProfile>(profile);

  useEffect(() => {
    setFormData(profile);
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveProfile(formData);
    onClose();
  };

  const handleClear = () => {
    setFormData({});
    onSaveProfile({});
    onClose();
  };

  const toggleFramework = (fw: string) => {
    setFormData((prev) => ({
      ...prev,
      framework: prev.framework === fw ? undefined : fw,
    }));
  };

  const toggleDatabase = (db: string) => {
    setFormData((prev) => ({
      ...prev,
      database: prev.database === db ? undefined : db,
    }));
  };

  const toggleExperience = (lvl: 'beginner' | 'intermediate' | 'expert') => {
    setFormData((prev) => ({
      ...prev,
      experienceLevel: prev.experienceLevel === lvl ? undefined : lvl,
    }));
  };

  const toggleDeployment = (method: 'cli' | 'console' | 'dockerfile') => {
    setFormData((prev) => ({
      ...prev,
      deploymentMethod: prev.deploymentMethod === method ? undefined : method,
    }));
  };

  const hasAnySelection = Object.values(formData).some((v) => v !== undefined && v !== '');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card text-card-foreground w-full max-w-lg rounded-2xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">پروفایل شخصی‌سازی کاربر</h3>
              <p className="text-[11px] text-muted-foreground">
                اطلاعات استک به ایجنت کمک می‌کند پاسخ‌ها را اختصاصی تولید کند (کلیک مجدد برای لغو انتخاب)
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

        {/* Body */}
        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
          {/* Framework */}
          <div className="space-y-1.5">
            <label className="font-semibold block text-foreground">
              فریم‌ورک اصلی پروژه:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FRAMEWORKS.map((fw) => (
                <button
                  key={fw}
                  type="button"
                  onClick={() => toggleFramework(fw)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    formData.framework === fw
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-muted/40 border-border hover:bg-muted text-foreground'
                  }`}
                >
                  {fw}
                </button>
              ))}
            </div>
          </div>

          {/* Database */}
          <div className="space-y-1.5">
            <label className="font-semibold block text-foreground">
              دیتابیس مورد استفاده:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DATABASES.map((db) => (
                <button
                  key={db}
                  type="button"
                  onClick={() => toggleDatabase(db)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    formData.database === db
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-muted/40 border-border hover:bg-muted text-foreground'
                  }`}
                >
                  {db}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div className="space-y-1.5">
            <label className="font-semibold block text-foreground">
              سطح تجربه در کار با لیارا:
            </label>
            <div className="space-y-1">
              {EXPERIENCE_LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => toggleExperience(lvl.id)}
                  className={`w-full text-right p-2.5 rounded-lg border text-xs font-medium transition-all flex items-center justify-between ${
                    formData.experienceLevel === lvl.id
                      ? 'bg-primary/10 border-primary text-primary shadow-sm'
                      : 'bg-muted/30 border-border hover:bg-muted text-foreground'
                  }`}
                >
                  <span>{lvl.label}</span>
                  {formData.experienceLevel === lvl.id && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          {/* Deployment Method */}
          <div className="space-y-1.5">
            <label className="font-semibold block text-foreground">
              روش استقرار ترجیحی:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {DEPLOYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleDeployment(m.id)}
                  className={`p-2 rounded-lg border text-[11px] font-medium transition-all text-center ${
                    formData.deploymentMethod === m.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-muted/40 border-border hover:bg-muted text-foreground'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border bg-muted/20">
          <div>
            {hasAnySelection && (
              <button
                onClick={handleClear}
                className="flex items-center gap-1 text-xs text-destructive hover:bg-destructive/10 px-3 py-1.5 rounded-xl border border-destructive/30 transition-colors"
                title="پاک کردن و بازگشت به حالت عمومی"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف شخصی‌سازی</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs border border-border hover:bg-muted transition-colors"
            >
              انصراف
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-bold shadow-sm"
            >
              ذخیره پروفایل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
