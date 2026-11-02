import type { Feature, FAQItem } from '@/types';

export const APP_NAME = 'StartupPilot AI' as const;

export const APP_DESCRIPTION =
  'AI-powered startup validation platform that helps entrepreneurs transform ideas into market-ready ventures with intelligent analysis, lean canvas generation, and real-time market intelligence.' as const;

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const FEATURES: Feature[] = [
  {
    title: 'AI Startup Validation',
    description:
      'Validate your startup idea in minutes with AI-powered market analysis, competitor mapping, and feasibility scoring.',
    icon: 'brain',
  },
  {
    title: 'Lean Canvas Generator',
    description:
      'Automatically generate comprehensive lean canvas models with intelligent suggestions for each building block.',
    icon: 'layout-grid',
  },
  {
    title: 'SWOT Analysis',
    description:
      'Get detailed strength, weakness, opportunity, and threat analysis powered by real-time market data.',
    icon: 'shield-check',
  },
  {
    title: 'Customer Personas',
    description:
      'AI-crafted customer personas with demographic data, pain points, and behavioral insights for precise targeting.',
    icon: 'users',
  },
  {
    title: 'Market Intelligence',
    description:
      'Access real-time market trends, TAM/SAM/SOM analysis, and competitive landscape mapping.',
    icon: 'trending-up',
  },
  {
    title: 'Smart Reports',
    description:
      'Generate investor-ready reports with actionable insights, financial projections, and growth strategies.',
    icon: 'file-text',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: 'Describe Your Idea',
    description: 'Tell us about your startup concept in a few sentences. Our AI understands context, industry, and market dynamics.',
    icon: 'pencil',
  },
  {
    step: 2,
    title: 'AI Analyzes Everything',
    description: 'Our engine processes your idea against thousands of data points, market trends, and successful startup patterns.',
    icon: 'cpu',
  },
  {
    step: 3,
    title: 'Get Actionable Insights',
    description: 'Receive a comprehensive validation report with scores, recommendations, and a clear roadmap to launch.',
    icon: 'rocket',
  },
] as const;

export const FAQS: FAQItem[] = [
  {
    question: 'How does the AI validation work?',
    answer:
      'Our AI engine analyzes your startup idea against thousands of data points including market trends, competitor landscapes, customer behaviors, and successful startup patterns. It uses advanced language models to generate comprehensive insights within minutes.',
  },
  {
    question: 'Is my startup idea kept confidential?',
    answer:
      'Absolutely. All data is encrypted at rest and in transit. We never share your ideas with third parties, and our AI models do not train on your proprietary information. Your intellectual property is fully protected.',
  },
  {
    question: 'Can I export my analysis reports?',
    answer:
      'Yes. Authenticated users can export reports from saved project intelligence. Reports are designed to be investor-ready and professionally formatted.',
  },
  {
    question: 'What makes this different from doing research myself?',
    answer:
      'StartupPilot AI processes and synthesizes information that would take weeks to research manually. Our AI cross-references real-time market data, academic research, and startup success patterns to deliver insights that are both comprehensive and actionable.',
  },
  {
    question: 'Can I collaborate with my team?',
    answer:
      'Yes. You can invite team members, assign roles, share analyses, and work together on startup validation projects in real time.',
  },
];

