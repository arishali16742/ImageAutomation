
import { z } from 'zod';
import type { GenerateAICaptionsAndHashtagsOutput } from '@/ai/flows/generate-ai-captions-hashtags';
import { GenerateAiPosterPromptsOutput } from '@/ai/flows/generate-ai-poster-prompts';

export const packageDetailsSchema = z.object({
    country: z.string().min(1, 'Country is required.'),
    destinations: z.string().min(1, 'At least one destination is required.'),
    price: z.string().min(1, 'Price is required.'),
    activities: z.string().min(1, 'At least one activity is required.'),
    attractions: z.string().min(1, 'At least one attraction is required.'),
    highlights: z.string().optional(),
    generatePosters: z.boolean().default(true),
    generatePhotorealistic: z.boolean().default(true),
    useAdvancedProvider: z.boolean().default(false),
    googleCloudAccessToken: z.string().optional(),
    googleCloudProjectId: z.string().optional(),
    geminiApiKey: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.useAdvancedProvider) {
        return !!data.googleCloudAccessToken && !!data.googleCloudProjectId;
      }
      // If not using advanced provider, Gemini API key is optional if it's in .env
      return true;
    },
    {
      message: 'Google Cloud Project ID and Access Token are required for the advanced provider.',
      path: ['googleCloudProjectId'], 
    }
  )
  .refine(data => data.generatePosters || data.generatePhotorealistic, {
      message: "You must select at least one type of content to generate.",
      path: ["generatePosters"] // Or just use a general error message
  });


export type PackageDetails = z.infer<typeof packageDetailsSchema>;

export type GeneratedPrompts = GenerateAiPosterPromptsOutput;

export type GeneratedContent = GenerateAICaptionsAndHashtagsOutput & {
  posterUrls: string[];
  photorealisticImageUrls: string[];
  campaignTitle: string;
  country: string;
  destinations: string[];
};

export type CombinedResult = {
  posterUrl: string;
  caption: string;
  title: string;
};

export type GenerationState = {
  status: 'idle' | 'prompts-loading' | 'prompts-success' | 'images-loading' | 'images-success' | 'error';
  data: GeneratedContent[] | null;
  error: string | null;
};
