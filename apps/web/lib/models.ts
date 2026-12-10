export const MODELS = [
  {
    value: 'gpt-4o-mini',
    label: 'GPT-4o mini',
    provider: 'OpenAI',
    description: 'Fast & cheap',
    free: false,
    disabled: false,
  },
  {
    value: 'gpt-4o',
    label: 'GPT-4o',
    provider: 'OpenAI',
    description: 'Most capable',
    free: false,
    disabled: false,
  },
  {
    value: 'gpt-3.5-turbo',
    label: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    description: 'Balanced',
    free: false,
    disabled: false,
  },
  {
    value: 'gpt-oss-20b',
    label: 'GPT OSS 20B',
    provider: 'Groq',
    description: 'Fastest',
    free: true,
    disabled: false,
  },
  {
    value: 'gpt-oss-120b',
    label: 'GPT OSS 120B',
    provider: 'Groq',
    description: 'Best quality',
    free: true,
    disabled: false,
  },
  {
    value: 'qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    provider: 'Groq',
    description: 'Balanced',
    free: true,
    disabled: false,
  },
] as const

export type ModelValue = typeof MODELS[number]['value']

const LEGACY_MODEL_LABELS: Record<string, string> = {
  'llama-3.1-8b': 'Llama 3.1 8B',
  'llama-3.3-70b': 'Llama 3.3 70B',
  'mixtral-8x7b': 'Mixtral 8x7B',
}

const MODEL_LABEL: Record<string, string> = {
  ...LEGACY_MODEL_LABELS,
  ...Object.fromEntries(MODELS.map(m => [m.value, m.label])),
}

export const getModelLabel = (value: string): string =>
  MODEL_LABEL[value] ?? value