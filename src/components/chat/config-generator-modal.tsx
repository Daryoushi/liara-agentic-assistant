'use client';

import React, { useState } from 'react';
import { FileCode, X, Copy, Check, Download, Layers } from 'lucide-react';

interface ConfigGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlatform?: string;
}

const PLATFORMS_CONFIG = [
  { id: 'nextjs', name: 'Next.js (Node)', port: 3000, platform: 'node', nodeVersion: '20' },
  { id: 'nodejs', name: 'Node.js / Express', port: 3000, platform: 'node', nodeVersion: '20' },
  { id: 'django', name: 'Python / Django', port: 8000, platform: 'django', pythonVersion: '3.11' },
  { id: 'fastapi', name: 'FastAPI / Python', port: 8000, platform: 'python', pythonVersion: '3.11' },
  { id: 'laravel', name: 'PHP / Laravel', port: 80, platform: 'laravel', phpVersion: '8.2' },
  { id: 'docker', name: 'Docker / Custom', port: 80, platform: 'docker' },
  { id: 'react', name: 'React (Static / SPA)', port: 80, platform: 'react' },
  { id: 'vue', name: 'Vue.js (SPA)', port: 80, platform: 'vue' },
  { id: 'go', name: 'Go (Golang)', port: 8080, platform: 'go' },
  { id: 'dotnet', name: '.NET Core', port: 8080, platform: 'dotnet' },
];

export function ConfigGeneratorModal({
  isOpen,
  onClose,
  initialPlatform = 'nextjs',
}: ConfigGeneratorModalProps) {
  const [platform, setPlatform] = useState<string>(initialPlatform);
  const [appName, setAppName] = useState<string>('my-app');
  const [port, setPort] = useState<number>(3000);
  const [hasDisk, setHasDisk] = useState<boolean>(false);
  const [diskName, setDiskName] = useState<string>('data');
  const [diskMount, setDiskMount] = useState<string>('/app/uploads');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentConfig = PLATFORMS_CONFIG.find((p) => p.id === platform) || PLATFORMS_CONFIG[0];

  const handlePlatformChange = (pId: string) => {
    setPlatform(pId);
    const found = PLATFORMS_CONFIG.find((p) => p.id === pId);
    if (found) {
      setPort(found.port);
    }
  };

  const configObj: Record<string, any> = {
    app: appName || 'my-app',
    port: port,
    platform: currentConfig.platform,
  };

  if (currentConfig.nodeVersion) {
    configObj.node = { version: currentConfig.nodeVersion };
  }
  if (currentConfig.pythonVersion) {
    configObj.python = { version: currentConfig.pythonVersion };
  }
  if (currentConfig.phpVersion) {
    configObj.php = { version: currentConfig.phpVersion };
  }

  configObj.build = { location: 'iran' };

  if (hasDisk && diskName && diskMount) {
    configObj.disks = [
      {
        name: diskName,
        mountTo: diskMount,
      },
    ];
  }

  const jsonOutput = JSON.stringify(configObj, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card text-card-foreground w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10 text-primary">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">تولید تعاملی فایل liara.json</h3>
              <p className="text-[11px] text-muted-foreground">
                پیکربندی استقرار سفارشی و بدون خطا برای تمامی پلتفرم‌های لیارا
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
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-h-[70vh] overflow-y-auto">
          {/* Controls */}
          <div className="space-y-3.5">
            <div>
              <label className="font-semibold block mb-1.5 text-foreground">
                انتخاب پلتفرم:
              </label>
              <select
                value={platform}
                onChange={(e) => handlePlatformChange(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {PLATFORMS_CONFIG.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1.5 text-foreground">
                شناسه برنامه در لیارا (App Name):
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="مثلاً my-next-app"
                className="w-full p-2.5 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-xs"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1.5 text-foreground">
                پورت اجرایی برنامه (Port):
              </label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-xs"
              />
            </div>

            {/* Persistent Disk */}
            <div className="p-3 rounded-xl bg-muted/30 border border-border space-y-2">
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={hasDisk}
                  onChange={(e) => setHasDisk(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span>اتصال دیسک دائمی (Persistent Disk)</span>
              </label>

              {hasDisk && (
                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-0.5">نام دیسک:</span>
                    <input
                      type="text"
                      value={diskName}
                      onChange={(e) => setDiskName(e.target.value)}
                      className="w-full p-1.5 rounded-lg bg-background border border-border font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-0.5">مسیر Mount:</span>
                    <input
                      type="text"
                      value={diskMount}
                      onChange={(e) => setDiskMount(e.target.value)}
                      className="w-full p-1.5 rounded-lg bg-background border border-border font-mono text-[11px]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preview Code */}
          <div className="space-y-2 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[11px] text-muted-foreground">
                پیش‌نمایش liara.json:
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-xs font-semibold"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500">کپی شد!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی کد</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex-1 rounded-xl border border-border overflow-hidden bg-background">
              <pre className="p-3 font-mono text-xs text-foreground overflow-x-auto h-full max-h-[220px]">
                <code>{jsonOutput}</code>
              </pre>
            </div>
            <p className="text-[11px] text-muted-foreground">
              💡 فایل را با نام <code>liara.json</code> در ریشه پروژه خود ذخیره کنید و سپس دستور <code>liara deploy</code> را اجرا کنید.
            </p>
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
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl text-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Copy className="w-3.5 h-3.5" />
            کپی فایل liara.json
          </button>
        </div>
      </div>
    </div>
  );
}
