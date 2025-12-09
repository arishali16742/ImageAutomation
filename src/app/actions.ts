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
    
    // Step 1 & 2: Generate prompts, captions and hashtags in parallel
    const [promptsResult, captionsAndHashtagsResult] = await Promise.all([
      generateAiPosterPrompts(commonInput as GenerateAiPosterPromptsInput),
      generateAICaptionsAndHashtags(commonInput as GenerateAICaptionsAndHashtagsInput),
    ]);

    if (!promptsResult || !captionsAndHashtagsResult) {
      throw new Error('Failed to generate initial content.');
    }

    // Step 3: Generate posters from all generated prompts
    const allPrompts = [...promptsResult.promptsWithText, ...promptsResult.promptsForPhotorealism];

    const postersInput: GeneratePostersInput = {
      posterPrompts: allPrompts,
      posterGenerationMethod,
      googleCloudAccessToken,
      googleCloudProjectId,
      geminiApiKey,
    };

    const postersResult = await generatePosters(postersInput);
    if (!postersResult || !postersResult.posterUrls || postersResult.posterUrls.length === 0) {
        throw new Error('Failed to generate posters. The AI model may have refused to generate images for the given prompts.');
    }

    // Combine results
    const combinedData: GeneratedContent = {
      ...captionsAndHashtagsResult,
      posterUrls: postersResult.posterUrls,
    };

    return { success: true, data: combinedData };
  } catch (error) {
    console.error('Error in generateContentAction:', error);
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}
