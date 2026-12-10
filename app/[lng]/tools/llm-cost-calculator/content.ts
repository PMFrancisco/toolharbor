export const toolInfo = {
  name: 'LLM API Cost Calculator',
  description:
    'Compare monthly API costs for GPT-6, Claude, Gemini, Grok, and DeepSeek. Includes prompt caching, batch discounts, and long-context pricing.',
  slug: 'llm-cost-calculator',
};

export const relatedTools = [
  { name: 'LLM Token Counter', href: '/tools/token-counter' },
  { name: 'Context Window Calculator', href: '/tools/context-window-calculator' },
  { name: 'JSON to TOON Converter', href: '/tools/json-to-toon-converter' },
];

export const features = [
  'Compare per-request, daily, and monthly costs for 16 current LLMs side by side',
  'Prices from official provider pricing pages, with the verification date shown',
  'Prompt caching: set a cache hit rate to see how cached input lowers the bill',
  'Batch API toggle applies the 50% discount where the provider offers one',
  'Long-context pricing tiers applied automatically when a prompt crosses the threshold',
  'Flags models whose context window cannot fit your request',
  'Presets for chatbots, RAG, coding agents, and bulk jobs; copy results as CSV',
];

export const howToSteps = [
  'Pick a preset or enter your own input and output tokens per request',
  'Set how many requests you expect per day',
  'Adjust the cache hit rate if you reuse a long system prompt or documents',
  'Turn on Batch API if your workload can wait for asynchronous results',
  'Compare the table, sorted from cheapest to most expensive, and copy it as CSV',
];

export const examples = [
  {
    title: 'Customer support chatbot',
    input: '2,000 input + 500 output tokens, 1,000 requests/day, 50% cache hits',
    output: 'GPT-6 Luna: ~$10.80/mo | Claude Sonnet 5.5: ~$213/mo | GPT-6.2 Astra: ~$852/mo',
  },
  {
    title: 'Coding agent with large context',
    input: '150,000 input + 8,000 output tokens, 200 requests/day, 80% cache hits',
    output:
      'Claude Haiku 5.5: ~$246/mo (long-context rate) | Claude Opus 5.5: ~$1,824/mo | GPT-6.2 Astra: ~$3,648/mo',
  },
];

export const explanation = {
  title: 'How Much Does an LLM API Cost?',
  content: [
    'LLM providers bill per token, with separate prices for input (your prompt) and output (the model response). Output tokens usually cost three to five times more than input tokens, so a long answer can cost more than a long prompt. This calculator multiplies your token volume by each provider’s published rates to estimate what a workload costs per request, per day, and per 30-day month.',
    'Prompt caching can change the bill dramatically. When the beginning of a prompt repeats across requests, such as a system prompt, tool definitions, or a shared document, providers charge a fraction of the normal input price for the cached part: between about 2% and 25% of it, depending on the provider. Set the cache hit rate to the share of input tokens you expect to reuse.',
    'Batch APIs trade speed for price. OpenAI, Anthropic, and Google offer 50% off for requests processed asynchronously, usually within 24 hours. That makes batch a good fit for evaluations, bulk summarization, classification, and data extraction. The calculator applies the discount only to providers that publish a flat batch rate.',
    'Some models charge more for very long prompts. OpenAI raises prices above 272K input tokens, xAI above 200K, and Claude Haiku 5.5 above 100K. The calculator switches to the long-context rate automatically and marks the affected rows, so you can see when a cheaper model stops being cheaper.',
    'Prices change often: providers launch new models every few months and adjust rates with little notice. The verification date under the table shows when the data was last checked against the official pricing pages linked there. Always confirm with your provider before committing to a budget.',
  ],
};

export const faqItems = [
  {
    question: 'Are the same tokens equal across providers?',
    answer:
      'No. Each provider uses its own tokenizer, so the same text produces different token counts. With the average ratios this site uses, Claude models produce roughly 60% more tokens than GPT models for the same English text. Use the LLM Token Counter to estimate tokens per model before comparing costs for a fixed piece of text.',
  },
  {
    question: 'Does the calculator include cache write costs?',
    answer:
      'No. It prices cache reads (hits) at the cached input rate and everything else at the normal input rate. Anthropic charges extra to write to the cache, typically 1.25x the input price for a 5-minute cache, so real costs are slightly higher on the first request that fills the cache.',
  },
  {
    question: 'Why does DeepSeek show a note about peak hours?',
    answer:
      'DeepSeek charges full price during peak hours (weekdays 01:00-04:00 and 06:00-10:00 UTC) and half price at other times. The calculator uses peak prices so the estimate is not too low.',
  },
  {
    question: 'Are reasoning or thinking tokens included?',
    answer:
      'Reasoning models bill their thinking tokens as output tokens. If you use a model with thinking enabled, include the expected thinking tokens in the output tokens field.',
  },
  {
    question: 'Is my data sent anywhere?',
    answer: 'No. All calculations run in your browser. Nothing you enter is sent to a server.',
  },
];
