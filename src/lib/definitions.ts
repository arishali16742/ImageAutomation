import { z } from 'zod';
import type { GenerateAICaptionsAndHashtagsOutput } from '@/ai/flows/generate-ai-captions-hashtags';
import type { GeneratePostersOutput } from '@/ai/flows/generate-posters';

export const packageDetailsSchema = z
  .object({
    country: z.string().min(1, 'Country is required.'),
    destinations: z.string().min(1, 'At least one destination is required.'),
    price: z.string().min(1, 'Price is required.'),
    activities: z.string().min(1, 'At least one activity is required.'),
    attractions: z.string().min(1, 'At least one attraction is required.'),
    highlights: z.string().optional(),
    posterGenerationMethod: z.enum(['Method 1', 'Method 2'], {
      required_error: 'You need to select a generation method.',
    }),
    googleCloudAccessToken: z.string().optional(),
    googleCloudProjectId: z.string().optional(),
    geminiApiKey: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.posterGenerationMethod === 'Method 1') {
        return !!data.googleCloudAccessToken && !!data.googleCloudProjectId;
      }
      return true;
    },
    {
      message: 'Google Cloud Access Token and Project ID are required for Method 1.',
      path: ['googleCloudAccessToken'],
    }
  )
   .refine(
    (data) => {
      if (data.posterGenerationMethod === 'Method 1') {
        return !!data.googleCloudAccessToken && !!data.googleCloudProjectId;
      }
      return true;
    },
    {
      message: 'Google Cloud Access Token and Project ID are required for Method 1.',
      path: ['googleCloudProjectId'],
    }
  )
  .refine(
    (data) => {
      if (data.posterGenerationMethod === 'Method 2') {
        return !!data.geminiApiKey;
      }
      return true;
    },
    {
      message: 'Gemini API Key is required for Method 2.',
      path: ['geminiApiKey'],
    }
  );

export type PackageDetails = z.infer<typeof packageDetailsSchema>;

export type GeneratedContent = GenerateAICaptionsAndHashtagsOutput & GeneratePostersOutput;

export type CombinedResult = {
  posterUrl: string;
  caption: string;
  title: string;
};

export type GenerationState = {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: GeneratedContent | null;
  error: string | null;
};
