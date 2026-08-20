/**
 * Cost & Token Tracker for Gemini 3.7 Flash & Embeddings
 */

// Prices per 1,000,000 tokens (USD)
const PRICING = {
  'gemini-3.7-flash': {
    input: 0.10,   // $0.10 per 1M tokens
    output: 0.40,  // $0.40 per 1M tokens
  },
  'gemini-2.5-flash': {
    input: 0.075,
    output: 0.30,
  },
  'text-embedding-3-small': {
    input: 0.02,
    output: 0.0,
  }
};

const USD_TO_TOMAN = 95000; // Estimated exchange rate for reporting

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface CostReport {
  usdCost: number;
  tomanCost: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model: string;
}

export function calculateCost(
  usage: TokenUsage,
  modelName: string = 'gemini-3.7-flash'
): CostReport {
  const modelPricing = PRICING[modelName as keyof typeof PRICING] || PRICING['gemini-3.7-flash'];
  
  const inputCost = (usage.promptTokens / 1_000_000) * modelPricing.input;
  const outputCost = (usage.completionTokens / 1_000_000) * modelPricing.output;
  const totalUsd = inputCost + outputCost;
  const totalToman = Math.round(totalUsd * USD_TO_TOMAN);

  return {
    usdCost: totalUsd,
    tomanCost: totalToman,
    promptTokens: usage.promptTokens,
    completionTokens: usage.completionTokens,
    totalTokens: usage.totalTokens,
    model: modelName,
  };
}
