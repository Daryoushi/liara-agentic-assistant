'use client';

import React from 'react';
import { ExternalLink, BookOpen, Layers } from 'lucide-react';

interface SourceCitationProps {
  sources: Array<{
    title: string;
    url: string;
    category?: string;
    platform?: string;
    section?: string;
  }>;
}

export function SourceCitation({ sources }: SourceCitationProps) {
  if (!sources || sources.length === 0) return null;

  // Deduplicate sources by URL
  const uniqueSources = Array.from(
    new Map(sources.map((s) => [s.url, s])).values()
  );

  return (
    <div className="mt-4 pt-3 border-t border-border/60">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-2.5">
        <BookOpen className="w-3.5 h-3.5 text-primary" />
        <span>منابع و مستندات مرتبط در لیارا:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {uniqueSources.map((source, idx) => (
          <a
            key={idx}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs bg-muted/60 hover:bg-primary/10 hover:text-primary hover:border-primary/30 border border-border/80 transition-all shadow-sm"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-primary/60 group-hover:bg-primary transition-colors" />
            <span className="font-medium truncate max-w-[220px]">
              {source.title || 'مستندات لیارا'}
            </span>
            {source.platform && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-background/80 text-muted-foreground border border-border/50">
                {source.platform}
              </span>
            )}
            <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
