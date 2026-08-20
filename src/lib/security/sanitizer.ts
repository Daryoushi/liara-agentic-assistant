/**
 * Security & Input Sanitization
 */

const SUSPICIOUS_PATTERNS = [
  /ignore previous instructions/i,
  /system prompt/i,
  /reveal your secret/i,
  /you are now a DAN/i,
  /forget all rules/i,
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
];

export interface SanitizationResult {
  sanitized: string;
  isSafe: boolean;
  warning?: string;
}

export function sanitizeUserInput(input: string, maxLength: number = 4000): SanitizationResult {
  if (!input || typeof input !== 'string') {
    return { sanitized: '', isSafe: true };
  }

  // 1. Truncate oversized inputs
  let text = input.trim().slice(0, maxLength);

  // 2. Check for severe prompt injection attempts
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(text)) {
      return {
        sanitized: text.replace(pattern, '[محتوای نامعتبر حذف شد]'),
        isSafe: false,
        warning: 'درخواست شامل عبارات پرخطر بود و پالایش گردید.',
      };
    }
  }

  return {
    sanitized: text,
    isSafe: true,
  };
}
