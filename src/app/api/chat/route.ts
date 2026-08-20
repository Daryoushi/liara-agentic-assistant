import { streamText, Message } from 'ai';
import { getAiModel } from '@/lib/ai/client';
import { agentTools } from '@/lib/ai/tools';
import { buildSystemPrompt } from '@/lib/ai/prompts';
import { extractUserProfileFromMessage, UserProfile } from '@/lib/ai/personalization';
import { checkRateLimit } from '@/lib/redis/rate-limiter';
import { getCachedQueryResponse, setCachedQueryResponse } from '@/lib/redis/query-cache';
import { sanitizeUserInput } from '@/lib/security/sanitizer';
import { logRequest } from '@/lib/monitoring/logger';
import { calculateCost } from '@/lib/monitoring/cost-calculator';

export const maxDuration = 60; // Set max execution duration for complex multi-step RAG

export async function POST(req: Request) {
  const startTime = Date.now();
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  
  try {
    const json = await req.json();
    const {
      messages,
      userProfile: incomingProfile,
      model: selectedModel,
    } = json as {
      messages: Message[];
      userProfile?: UserProfile;
      model?: string;
    };

    const activeModelName = selectedModel || process.env.AVALAI_MODEL || 'gemini-3.7-flash';

    // Client identifier for Rate Limiting
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    
    // 1. Rate Limiting Check
    const rateLimit = await checkRateLimit(clientIp, 25, 60);
    if (!rateLimit.success) {
      logRequest({
        requestId,
        clientIp,
        durationMs: Date.now() - startTime,
        status: 'rate_limited',
        errorMessage: 'Too many requests',
      });

      return new Response(
        JSON.stringify({
          error: 'تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً چند لحظه صبر کنید.',
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!messages || !messages.length) {
      return new Response(JSON.stringify({ error: 'پیامی ارسال نشده است.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const lastMessage = messages[messages.length - 1];
    const userPrompt = lastMessage.content || '';

    // 2. Input Sanitization
    const { sanitized, isSafe } = sanitizeUserInput(userPrompt);
    if (!isSafe) {
      lastMessage.content = sanitized;
    }

    // 3. User Profile Extraction & Personalization
    const updatedProfile = extractUserProfileFromMessage(userPrompt, incomingProfile);

    // 4. Check Query Cache (Redis)
    const profileKey = `${updatedProfile.framework || ''}:${updatedProfile.database || ''}:${activeModelName}`;
    const cached = await getCachedQueryResponse(userPrompt, profileKey);

    if (cached) {
      logRequest({
        requestId,
        clientIp,
        durationMs: Date.now() - startTime,
        status: 'success',
        cacheHit: true,
        userFramework: updatedProfile.framework,
        tokensUsed: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      });

      return new Response(
        `0:${JSON.stringify(cached.content)}\n`,
        {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-Cache-Hit': 'true',
            'X-User-Profile': encodeURIComponent(JSON.stringify(updatedProfile)),
            'X-Active-Model': activeModelName,
          },
        }
      );
    }

    // 5. System Prompt Construction
    const systemPrompt = buildSystemPrompt(updatedProfile);

    // 6. Invoke Agentic Loop with user-selected model & Tools
    const result = await streamText({
      model: getAiModel(activeModelName),
      system: systemPrompt,
      messages,
      tools: agentTools,
      maxSteps: 5,
      temperature: 0.2,
      onFinish: async ({ text, usage }) => {
        const durationMs = Date.now() - startTime;
        const promptTokens = usage?.promptTokens || 0;
        const completionTokens = usage?.completionTokens || 0;
        const totalTokens = promptTokens + completionTokens;

        calculateCost({
          promptTokens,
          completionTokens,
          totalTokens,
        }, activeModelName);

        // Save to cache for future requests
        if (text && text.length > 50) {
          await setCachedQueryResponse(
            userPrompt,
            {
              content: text,
              cachedAt: new Date().toISOString(),
            },
            profileKey,
            86400
          );
        }

        logRequest({
          requestId,
          clientIp,
          durationMs,
          status: 'success',
          cacheHit: false,
          userFramework: updatedProfile.framework,
          tokensUsed: { promptTokens, completionTokens, totalTokens },
        });
      },
    });

    return result.toDataStreamResponse({
      headers: {
        'X-User-Profile': encodeURIComponent(JSON.stringify(updatedProfile)),
        'X-Active-Model': activeModelName,
      },
    });
  } catch (error: any) {
    const durationMs = Date.now() - startTime;
    logRequest({
      requestId,
      durationMs,
      status: 'error',
      errorMessage: error?.message || 'Internal Server Error',
    });

    return new Response(
      JSON.stringify({
        error: 'متاسفانه در پردازش درخواست خطایی رخ داد. لطفاً مجدداً تلاش نمایید.',
        detail: error?.message,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
