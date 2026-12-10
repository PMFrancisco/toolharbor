/**
 * Single source of truth for LLM model data used by the AI tools
 * (token counter, context window calculator, cost calculator).
 *
 * Prices are USD per 1M tokens, standard (non-batch) tier, taken from each
 * provider's official pricing page. Update MODELS_VERIFIED_AT whenever the
 * data is re-checked.
 */

export const MODELS_VERIFIED_AT = '2026-12-06';

export type LlmProvider = 'OpenAI' | 'Anthropic' | 'Google' | 'xAI' | 'DeepSeek';

export interface LongContextPricing {
  /** Prompts with more input tokens than this are billed at the rates below. */
  aboveTokens: number;
  input: number;
  cachedInput: number;
  output: number;
}

export interface ModelPricing {
  input: number;
  cachedInput: number;
  output: number;
  longContext?: LongContextPricing;
}

export interface LlmModel {
  id: string;
  name: string;
  provider: LlmProvider;
  /** Average characters per token, used for client-side estimates. */
  charsPerToken: number;
  contextWindow: number;
  pricing: ModelPricing;
  /** Short caveat shown next to the model (e.g. scheduled price change). */
  note?: string;
}

/**
 * Batch API discount per provider (0.5 = 50% off). Providers without a
 * published flat batch discount are left out.
 */
export const BATCH_DISCOUNT: Partial<Record<LlmProvider, number>> = {
  OpenAI: 0.5,
  Anthropic: 0.5,
  Google: 0.5,
};

export const MODEL_SOURCES: Record<LlmProvider, string> = {
  OpenAI: 'https://developers.openai.com/api/docs/pricing',
  Anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing',
  Google: 'https://ai.google.dev/gemini-api/docs/pricing',
  xAI: 'https://docs.grok.com/developers/pricing',
  DeepSeek: 'https://api-docs.deepseek.com/quick_start/pricing',
};

const OPENAI_CONTEXT = 1_050_000;
const GEMINI_CONTEXT = 1_048_576;
const ONE_MILLION = 1_000_000;

export const LLM_MODELS: LlmModel[] = [
  // OpenAI — long-context rates apply above 272K input tokens
  {
    id: 'gpt-6.2-astra',
    name: 'GPT-6.2 Astra',
    provider: 'OpenAI',
    charsPerToken: 4.0,
    contextWindow: OPENAI_CONTEXT,
    pricing: {
      input: 8,
      cachedInput: 0.4,
      output: 40,
      longContext: { aboveTokens: 272_000, input: 16, cachedInput: 0.8, output: 60 },
    },
  },
  {
    id: 'gpt-6.2-sol',
    name: 'GPT-6.2 Sol',
    provider: 'OpenAI',
    charsPerToken: 4.0,
    contextWindow: OPENAI_CONTEXT,
    pricing: {
      input: 2,
      cachedInput: 0.1,
      output: 10,
      longContext: { aboveTokens: 272_000, input: 4, cachedInput: 0.2, output: 15 },
    },
  },
  {
    id: 'gpt-6.1-terra',
    name: 'GPT-6.1 Terra',
    provider: 'OpenAI',
    charsPerToken: 4.0,
    contextWindow: OPENAI_CONTEXT,
    pricing: {
      input: 1,
      cachedInput: 0.05,
      output: 5,
      longContext: { aboveTokens: 272_000, input: 2, cachedInput: 0.1, output: 7.5 },
    },
  },
  {
    id: 'gpt-6-luna',
    name: 'GPT-6 Luna',
    provider: 'OpenAI',
    charsPerToken: 4.0,
    contextWindow: OPENAI_CONTEXT,
    pricing: {
      input: 0.1,
      cachedInput: 0.01,
      output: 0.5,
      longContext: { aboveTokens: 272_000, input: 0.2, cachedInput: 0.02, output: 0.75 },
    },
  },
  // Anthropic — current tokenizer: 1M tokens ≈ 2.5M characters
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    provider: 'Anthropic',
    charsPerToken: 2.5,
    contextWindow: ONE_MILLION,
    pricing: { input: 8, cachedInput: 0.2, output: 40 },
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    provider: 'Anthropic',
    charsPerToken: 2.5,
    contextWindow: ONE_MILLION,
    pricing: { input: 4, cachedInput: 0.2, output: 20 },
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    charsPerToken: 2.5,
    contextWindow: ONE_MILLION,
    pricing: { input: 2, cachedInput: 0.1, output: 10 },
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    charsPerToken: 2.5,
    contextWindow: ONE_MILLION,
    pricing: {
      input: 0.1,
      cachedInput: 0.01,
      output: 0.5,
      longContext: { aboveTokens: 100_000, input: 0.5, cachedInput: 0.05, output: 2.5 },
    },
  },
  // Google
  {
    id: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    provider: 'Google',
    charsPerToken: 4.0,
    contextWindow: GEMINI_CONTEXT,
    pricing: { input: 4, cachedInput: 0.2, output: 20 },
  },
  {
    id: 'gemini-4-argon',
    name: 'Gemini 4 Argon',
    provider: 'Google',
    charsPerToken: 4.0,
    contextWindow: GEMINI_CONTEXT,
    pricing: { input: 4, cachedInput: 0.2, output: 20 },
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'Google',
    charsPerToken: 4.0,
    contextWindow: GEMINI_CONTEXT,
    pricing: { input: 1.5, cachedInput: 0.075, output: 7.5 },
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    provider: 'Google',
    charsPerToken: 4.0,
    contextWindow: GEMINI_CONTEXT,
    pricing: { input: 0.75, cachedInput: 0.075, output: 3.75 },
    note: 'Introductory price until Dec 31, 2026; $1.50 / $7.50 from Jan 1, 2027',
  },
  // xAI — long-context rates apply above 200K input tokens
  {
    id: 'grok-4.7',
    name: 'Grok 4.7',
    provider: 'xAI',
    charsPerToken: 4.0,
    contextWindow: 500_000,
    pricing: {
      input: 2,
      cachedInput: 0.5,
      output: 6,
      longContext: { aboveTokens: 200_000, input: 4, cachedInput: 1, output: 12 },
    },
  },
  {
    id: 'grok-4.3',
    name: 'Grok 4.3',
    provider: 'xAI',
    charsPerToken: 4.0,
    contextWindow: ONE_MILLION,
    pricing: {
      input: 1.25,
      cachedInput: 0.2,
      output: 2.5,
      longContext: { aboveTokens: 200_000, input: 2.5, cachedInput: 0.4, output: 5 },
    },
  },
  // DeepSeek — peak-hour prices; off-peak is 50% off
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    provider: 'DeepSeek',
    charsPerToken: 3.5,
    contextWindow: ONE_MILLION,
    pricing: { input: 1.32, cachedInput: 0.044, output: 3.96 },
    note: 'Peak-hour price; 50% off outside peak hours',
  },
  {
    id: 'deepseek-flash',
    name: 'DeepSeek V4.1 Flash',
    provider: 'DeepSeek',
    charsPerToken: 3.5,
    contextWindow: ONE_MILLION,
    pricing: { input: 0.3, cachedInput: 0.006, output: 1.2 },
    note: 'Peak-hour price; 50% off outside peak hours',
  },
];

export const LLM_PROVIDERS: LlmProvider[] = Array.from(new Set(LLM_MODELS.map((m) => m.provider)));

export function formatVerifiedDate(date: string = MODELS_VERIFIED_AT): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Provider pricing pages, in display order, for source notes. */
export const LLM_DATA_SOURCES = LLM_PROVIDERS.map((provider) => ({
  label: provider,
  href: MODEL_SOURCES[provider],
}));
