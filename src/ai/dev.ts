import { config } from 'dotenv';
config();

import '@/ai/flows/generate-ai-poster-prompts.ts';
import '@/ai/flows/generate-ai-captions-hashtags.ts';
import '@/ai/flows/generate-posters.ts';
import '@/ai/flows/generate-photorealistic-images.ts';
import '@/ai/flows/generate-story-prompts.ts';
import '@/ai/flows/generate-story-images.ts';
