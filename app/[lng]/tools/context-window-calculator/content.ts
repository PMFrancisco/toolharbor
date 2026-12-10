export const toolInfo = {
  name: 'Context Window Calculator',
  description:
    'Calculate how much of an LLM context window your prompts use. Visual breakdown for GPT-6, Claude, Gemini, Grok, and DeepSeek.',
  slug: 'context-window-calculator',
};

export const relatedTools = [
  { name: 'LLM Token Counter', href: '/tools/token-counter' },
  { name: 'LLM API Cost Calculator', href: '/tools/llm-cost-calculator' },
  { name: 'Word & Character Counter', href: '/tools/word-counter' },
  { name: 'JSON Formatter', href: '/tools/json-formatter' },
];

export const features = [
  'Calculate context window usage for 16 current LLM models across 5 providers',
  'Separate inputs for system prompt, few-shot examples, and user message',
  'Visual progress bar with color-coded usage levels',
  'Real-time token estimation as you type',
  'Breakdown of tokens per section with total and remaining counts',
  'Copy full analysis summary to clipboard',
];

export const howToSteps = [
  'Select your target model from the dropdown — context window size updates automatically',
  'Enter your system prompt in the first textarea',
  'Add any few-shot examples in the second textarea (optional)',
  'Type the user message in the third textarea',
  'Watch the usage bar and breakdown update in real time as you type',
  'Click "Copy Summary" to export the full analysis as plain text',
];

export const examples = [
  {
    title: 'Simple chatbot prompt',
    input:
      'Model: GPT-6.2 Sol | System: "You are a helpful assistant." | Message: "What is TypeScript?"',
    output: 'System: ~7 tokens | Message: ~5 tokens | Total: ~12 / 1.05M (0.00%)',
  },
  {
    title: 'Few-shot coding assistant',
    input: 'Model: Claude Opus 5.5 | System: 150 chars | Examples: 800 chars | Message: 200 chars',
    output:
      'System: ~60 tokens | Examples: ~320 tokens | Message: ~80 tokens | Total: ~460 / 1M (0.05%)',
  },
];

export const explanation = {
  title: 'Why Use a Context Window Calculator?',
  content: [
    "Every LLM has a context window — a maximum number of tokens it can process in a single request. This includes your system prompt, conversation history, few-shot examples, the user message, and the model's response. If your input exceeds the context window, the API will reject the request or truncate your content.",
    "This calculator helps you design prompts that fit within your target model's limits. By separating inputs into system prompt, few-shot examples, and user message, you can see exactly where your tokens are going and optimize each section independently. The visual bar gives instant feedback on how close you are to the limit.",
    'Context window sizes still vary across models. Grok 4.7 accepts 500K tokens, while GPT-6.2, Claude Opus 5.5 and Sonnet 5.5, Gemini 4, and DeepSeek V4 all support around 1M. A bigger window is not always cheaper: OpenAI, xAI, and Claude Haiku 5.5 charge higher rates once a prompt passes a long-context threshold. This tool lets you compare models and find the most efficient fit.',
    "For production applications, you need to reserve tokens for the model's response. If your prompt uses 90% of the context window, the model only has 10% left for its answer. A good rule of thumb is to keep prompt usage under 50-60% for conversational applications and under 80% for single-turn tasks. The color-coded bar helps you stay in safe territory.",
    'All calculations happen in your browser. Your system prompts, examples, and messages are never sent to any server. This makes the tool safe for confidential prompts, proprietary few-shot examples, and internal documentation that you plan to include in your LLM context.',
  ],
};

export const faqItems = [
  {
    question: 'How is token usage calculated?',
    answer:
      "Token counts are estimated using average character-to-token ratios for each model family. OpenAI, Google, and xAI models average about 4 characters per token, DeepSeek about 3.5, and Anthropic's current tokenizer about 2.5. These are approximations — actual counts depend on the specific tokenizer and content type.",
  },
  {
    question: 'What do the usage bar colors mean?',
    answer:
      "Green (0-25%) means you have plenty of room. Yellow-green (25-50%) is moderate usage. Yellow (50-80%) means you're using a significant portion. Red (80%+) means you're near the limit and should consider shortening your prompt or using a model with a larger context window.",
  },
  {
    question: "Should I leave room for the model's response?",
    answer:
      'Yes. The context window includes both input and output tokens. If your prompt fills 95% of the window, the model can only generate a very short response. For chat applications, aim to keep prompt usage under 50%. For single-turn tasks with known output length, you can go higher.',
  },
  {
    question: 'Why do Claude models show more tokens for the same text?',
    answer:
      "Anthropic's tokenizer uses a slightly smaller average characters-per-token ratio than OpenAI's, resulting in higher token counts for the same text. This is normal — different tokenizer vocabularies encode text at different densities.",
  },
  {
    question: 'Is this tool useful for estimating API costs?',
    answer:
      'Yes. Since most providers charge per token, knowing approximate token counts helps you estimate costs before making API calls. Use the LLM API Cost Calculator to turn token counts into per-request and monthly costs across current models.',
  },
];
