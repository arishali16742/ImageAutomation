
import { z } from 'zod';
import type { GenerateAICaptionsAndHashtagsOutput } from '@/ai/flows/generate-ai-captions-hashtags';
import { GenerateAiPosterPromptsOutput } from '@/ai/flows/generate-ai-poster-prompts';

export const packageDetailsSchema = z.object({
    title: z.string().min(1, 'Title is required.'),
    country: z.string().min(1, 'Country is required.'),
    destinations: z.string().min(1, 'At least one destination is required.'),
    price: z.string().min(1, 'Price is required.'),
    original_price: z.string().optional(),
    discount: z.string().optional(),
    duration: z.string().optional(),
    activities: z.string().min(1, 'At least one activity is required.'),
    attractions: z.string().min(1, 'At least one attraction is required.'),
    highlights: z.string().optional(),
    posterCount: z.enum(['3', '6', '9']).default('9'),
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
      return true;
    },
    {
      message: 'Google Cloud Project ID and Access Token are required for the advanced provider.',
      path: ['googleCloudProjectId'], 
    }
  )
  .refine(data => data.generatePosters || data.generatePhotorealistic, {
      message: "You must select at least one type of content to generate.",
      path: ["generatePosters"]
  });

export const storyPackageDetailsSchema = z.object({
  country: z.string().min(1, 'Country is required'),
  package_title: z.string().min(1, 'Package title is required'),
  destinations: z.string().min(1, 'Destinations are required'),
  price_with_flights: z.string().min(1, 'Price with flights is required'),
  price_without_flights: z.string().min(1, 'Price without flights is required'),
  attractions: z.string().optional(),
  activities: z.string().optional(),
  day_1_title: z.string().optional(),
  day_1_activities: z.string().optional(),
  day_2_title: z.string().optional(),
  day_2_activities: z.string().optional(),
  day_3_title: z.string().optional(),
  day_3_activities: z.string().optional(),
  day_4_title: z.string().optional(),
  day_4_activities: z.string().optional(),
  day_5_title: z.string().optional(),
  day_5_activities: z.string().optional(),
  day_6_title: z.string().optional(),
  day_6_activities: z.string().optional(),
  day_7_title: z.string().optional(),
  day_7_activities: z.string().optional(),
  duration: z.enum(['3', '5', '7']),
});

export type StoryPackageDetails = z.infer<typeof storyPackageDetailsSchema>;


export type PackageDetails = z.infer<typeof packageDetailsSchema>;

export type GeneratedPrompts = GenerateAiPosterPromptsOutput;

export type GeneratedStoryPrompts = {
  prompts: string[];
};

export type GeneratedContent = GenerateAICaptionsAndHashtagsOutput & {
  posterUrls: string[];
  photorealisticImageUrls: string[];
  campaignTitle: string;
  country: string;
  destinations: string[];
};

export type GeneratedStoryContent = {
  imageUrls: string[];
  country: string;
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

export type StoryGenerationState = {
  status: 'idle' | 'prompts-loading' | 'prompts-success' | 'images-loading' | 'images-success' | 'error';
  prompts: GeneratedStoryPrompts | null;
  data: GeneratedStoryContent | null;
  error: string | null;
};
