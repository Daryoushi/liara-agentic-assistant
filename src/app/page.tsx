'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { ChatInterface } from '@/components/chat/chat-interface';
import { UserProfileModal } from '@/components/chat/user-profile-card';
import { ConfigGeneratorModal } from '@/components/chat/config-generator-modal';
import { PricingCalculator } from '@/components/chat/pricing-calculator';
import { MetricsModal } from '@/components/metrics-modal';
import { ModelSelectorModal } from '@/components/model-selector-modal';
import { UserProfile } from '@/lib/ai/personalization';

export default function Home() {
  const [userProfile, setUserProfile] = useState<UserProfile>({});
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.7-flash');
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);
  const [isPricingOpen, setIsPricingOpen] = useState<boolean>(false);
  const [isMetricsOpen, setIsMetricsOpen] = useState<boolean>(false);
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [externalQuery, setExternalQuery] = useState<string | null>(null);

  // Load user profile and preferred model from LocalStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('liara_user_profile');
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      }
      const savedModel = localStorage.getItem('liara_preferred_model');
      if (savedModel) {
        setSelectedModel(savedModel);
      }
      const savedTheme = localStorage.getItem('liara_theme');
      if (savedTheme === 'light') {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
      } else {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSaveProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    try {
      const hasAny = Object.values(newProfile).some((v) => v !== undefined && v !== '');
      if (hasAny) {
        localStorage.setItem('liara_user_profile', JSON.stringify(newProfile));
      } else {
        localStorage.removeItem('liara_user_profile');
      }
    } catch {
      // ignore
    }
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setUserProfile((prev) => {
      const merged = { ...prev, ...newProfile };
      try {
        localStorage.setItem('liara_user_profile', JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    try {
      localStorage.setItem('liara_preferred_model', modelId);
    } catch {
      // ignore
    }
  };

  const handleToggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('liara_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('liara_theme', 'light');
      }
      return next;
    });
  };

  const handleAskAboutPlan = (query: string) => {
    setExternalQuery(query);
    setIsPricingOpen(false);
  };

  return (
    <main className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
      <Header
        userProfile={userProfile}
        selectedModel={selectedModel}
        onOpenModelSelector={() => setIsModelSelectorOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenConfigGenerator={() => setIsConfigOpen(true)}
        onOpenPricing={() => setIsPricingOpen(true)}
        onOpenMetrics={() => setIsMetricsOpen(true)}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex-1 flex flex-col">
        <ChatInterface
          userProfile={userProfile}
          selectedModel={selectedModel}
          onOpenModelSelector={() => setIsModelSelectorOpen(true)}
          onUpdateProfile={handleUpdateProfile}
          onOpenPricing={() => setIsPricingOpen(true)}
          onOpenConfig={() => setIsConfigOpen(true)}
          externalQuery={externalQuery}
          onClearExternalQuery={() => setExternalQuery(null)}
        />
      </div>

      {/* Modals */}
      <ModelSelectorModal
        isOpen={isModelSelectorOpen}
        onClose={() => setIsModelSelectorOpen(false)}
        selectedModel={selectedModel}
        onSelectModel={handleSelectModel}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={userProfile}
        onSaveProfile={handleSaveProfile}
      />

      <ConfigGeneratorModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        initialPlatform={userProfile.framework?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'nextjs'}
      />

      <PricingCalculator
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        onAskAboutPlan={handleAskAboutPlan}
      />

      <MetricsModal
        isOpen={isMetricsOpen}
        onClose={() => setIsMetricsOpen(false)}
      />
    </main>
  );
}
