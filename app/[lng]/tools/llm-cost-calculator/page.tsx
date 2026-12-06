import type { Metadata } from 'next';
import { generateToolMetadata } from '@/lib/seo';
import { LlmCostCalculatorTool } from './LlmCostCalculatorTool';

export const metadata: Metadata = generateToolMetadata({
  name: 'LLM API Cost Calculator',
  description:
    'Compare monthly API costs for GPT-6, Claude, Gemini, Grok, and DeepSeek. Includes prompt caching, batch discounts, and long-context pricing.',
  slug: 'llm-cost-calculator',
  keywords: [
    'llm cost calculator',
    'llm api pricing',
    'openai api cost calculator',
    'claude api pricing',
    'gemini api pricing',
    'ai api cost comparison',
    'token cost calculator',
  ],
});

export default function LlmCostCalculatorPage() {
  return <LlmCostCalculatorTool />;
}
