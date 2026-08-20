import pino from 'pino';

const isProduction = process.env.NODE_ENV === 'production';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: !isProduction
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    service: 'liara-agentic-docs',
    version: '1.0.0',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export interface RequestLogData {
  requestId: string;
  clientIp?: string;
  durationMs: number;
  tokensUsed?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  toolsCalled?: string[];
  cacheHit?: boolean;
  userFramework?: string;
  status: 'success' | 'rate_limited' | 'error';
  errorMessage?: string;
}

export function logRequest(data: RequestLogData) {
  if (data.status === 'error') {
    logger.error(data, `[Chat Request Failed] - ${data.requestId} in ${data.durationMs}ms`);
  } else if (data.status === 'rate_limited') {
    logger.warn(data, `[Rate Limited] - ${data.requestId}`);
  } else {
    logger.info(data, `[Chat Request Success] - ${data.requestId} in ${data.durationMs}ms | Tokens: ${data.tokensUsed?.totalTokens || 0} | Tools: ${data.toolsCalled?.join(', ') || 'none'}`);
  }
}
