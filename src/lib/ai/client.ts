import { createOpenAI } from '@ai-sdk/openai';

const avalaiApiKey = process.env.AVALAI_API_KEY || process.env.OPENAI_API_KEY || 'demo-key';
const avalaiBaseUrl = process.env.AVALAI_BASE_URL || 'https://api.avalai.ir/v1';

export const avalai = createOpenAI({
  apiKey: avalaiApiKey,
  baseURL: avalaiBaseUrl,
});

export const AVAILABLE_MODELS = [
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    provider: 'Google',
    badge: 'پیشنهادی',
    description: 'بهترین تعادل بین سرعت بالا، درک زبان فارسی و ابزارخوانی ایجنتی',
    speed: 'فوق‌العاده سریع',
    cost: 'بسیار اقتصادی',
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'OpenAI',
    badge: 'سریع',
    description: 'مدل سبک، پرسرعت و ارزان شرکت OpenAI با دقت عالی',
    speed: 'بسیار سریع',
    cost: 'بسیار اقتصادی',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    badge: 'قدرتمند',
    description: 'پرچمدار همه‌منظوره OpenAI با درک عمیق مسائل پیچیده برنامه‌نویسی',
    speed: 'متوسط',
    cost: 'حرفه‌ای',
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    badge: 'تحلیل کد',
    description: 'بهترین مدل در تحلیل ساختار کدهای پیچیده و معماری ابری',
    speed: 'متوسط',
    cost: 'حرفه‌ای',
  },
  {
    id: 'deepseek-chat',
    name: 'DeepSeek V3',
    provider: 'DeepSeek',
    badge: 'محبوب',
    description: 'مدل قدرتمند متنباز DeepSeek با توانایی عالی در کدنویسی',
    speed: 'سریع',
    cost: 'بسیار اقتصادی',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'Google',
    badge: 'پایدار',
    description: 'مدل بسیار پایدار و سبک گوگل برای پردازش سریع مستندات',
    speed: 'فوق‌العاده سریع',
    cost: 'بسیار اقتصادی',
  },
];

export function getAiModel(modelName?: string) {
  const selected = modelName || process.env.AVALAI_MODEL || 'gemini-3.7-flash';
  return avalai(selected);
}
