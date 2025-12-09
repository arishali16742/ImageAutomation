'use server';

import {
  generateAICaptionsAndHashtags,
  type GenerateAICaptionsAndHashtagsInput,
} from '@/ai/flows/generate-ai-captions-hashtags';
import {
  generateAiPosterPrompts,
  type GenerateAiPosterPromptsInput,
} from '@/ai/flows/generate-ai-poster-prompts';
import { generatePosters, type GeneratePostersInput } from '@/ai/flows/generate-posters';
import { generatePhotorealisticImages } from '@/ai/flows/generate-photorealistic-images';
import type { GeneratedContent, PackageDetails } from '@/lib/definitions';
import { packageDetailsSchema } from '@/lib/definitions';

function splitByLines(input: string): string[] {
    return input.split('\n').map(s => s.trim()).filter(Boolean);
}

export async function generateContentAction(
  formData: PackageDetails
): Promise<{ success: boolean; data?: GeneratedContent; error?: string }> {
  const validatedFields = packageDetailsSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      success: false,
      error: validatedFields.error.flatten().fieldErrors.toString(),
    };
  }

  const {
    country,
    destinations,
    price,
    activities,
    highlights,
    attractions,
    posterGenerationMethod,
    googleCloudAccessToken,
    googleCloudProjectId,
    geminiApiKey,
  } = validatedFields.data;

  try {
    const commonInput = {
      country,
      price,
      destinations: splitByLines(destinations),
      activities: splitByLines(activities),
      highlights: highlights ? splitByLines(highlights) : undefined,
      attractions: attractions ? splitByLines(attractions) : undefined,
    };
    
    // Step 1: Generate all prompts and captions/hashtags in parallel
    const [promptsResult, captionsAndHashtagsResult] = await Promise.all([
      generateAiPosterPrompts(commonInput as GenerateAiPosterPromptsInput),
      generateAICaptionsAndHashtags(commonInput as GenerateAICaptionsAndHashtagsInput),
    ]);

    if (!promptsResult || !captionsAndHashtagsResult) {
      throw new Error('Failed to generate initial content.');
    }

    // Step 2: Generate the 6 photorealistic images and 9 posters in parallel
    const posterGenInput: GeneratePostersInput = {
      posterPrompts: promptsResult.promptsWithText,
      posterGenerationMethod,
      googleCloudAccessToken,
      googleCloudProjectId,
      geminiApiKey,
    };

    const photorealisticGenInput: GeneratePostersInput = {
        posterPrompts: promptsResult.promptsForPhotorealism,
        posterGenerationMethod,
        googleCloudAccessToken,
        googleCloudProjectId,
        geminiApiKey,
    }

    const [postersResult, photorealisticImagesResult] = await Promise.all([
        generatePosters(posterGenInput),
        generatePhotorealisticImages(photorealisticGenInput),
    ]);
    
    if (!postersResult || !postersResult.posterUrls || postersResult.posterUrls.length === 0) {
        throw new Error('Failed to generate posters. The AI model may have refused to generate images for the given prompts.');
    }

    if (!photorealisticImagesResult || !photorealisticImagesResult.posterUrls || photorealisticImagesResult.posterUrls.length === 0) {
        throw new Error('Failed to generate photorealistic images. The AI model may have refused to generate images for the given prompts.');
    }

    // Combine results
    const combinedData: GeneratedContent = {
      ...captionsAndHashtagsResult,
      // The 9 posters with text come first, then the 6 photorealistic images
      posterUrls: [...postersResult.posterUrls, ...photorealisticImagesResult.posterUrls],
    };

    return { success: true, data: combinedData };
  } catch (error) {
    console.error('Error in generateContentAction:', error);
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}
