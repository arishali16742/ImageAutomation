
'use server';

import {
  generateAICaptionsAndHashtags,
  type GenerateAICaptionsAndHashtagsInput,
} from '@/ai/flows/generate-ai-captions-hashtags';
import {
  generateAiPosterPrompts,
  type GenerateAiPosterPromptsInput,
} from '@/ai/flows/generate-ai-poster-prompts';
import { generatePosters } from '@/ai/flows/generate-posters';
import { generatePhotorealisticImages } from '@/ai/flows/generate-photorealistic-images';
import type { GeneratedContent, PackageDetails } from '@/lib/definitions';
import { packageDetailsSchema } from '@/lib/definitions';

function splitByLines(input: string): string[] {
  return input.split('\n').map((s) => s.trim()).filter(Boolean);
}

export async function generateContentAction(
  packages: PackageDetails[]
): Promise<{ success: boolean; data?: GeneratedContent[]; error?: string }> {
  const validationResults = packages.map((pkg) =>
    packageDetailsSchema.safeParse(pkg)
  );
  const invalidPackage = validationResults.find((res) => !res.success);

  if (invalidPackage && !invalidPackage.success) {
    return {
      success: false,
      error: invalidPackage.error.flatten().fieldErrors.toString(),
    };
  }

  try {
    const generationPromises = packages.map(async (pkg) => {
      const {
        country,
        destinations,
        price,
        activities,
        highlights,
        attractions,
        useAdvancedProvider,
        googleCloudAccessToken,
        googleCloudProjectId,
        geminiApiKey,
        generatePosters: genPosters,
        generatePhotorealistic: genPhotorealistic,
      } = pkg;

      const commonInput = {
        country,
        price,
        destinations: splitByLines(destinations),
        activities: splitByLines(activities),
        highlights: highlights ? splitByLines(highlights) : undefined,
        attractions: attractions ? splitByLines(attractions) : undefined,
      };

      // Step 1: Generate prompts and captions/hashtags in parallel
      const [promptsResult, captionsAndHashtagsResult] = await Promise.all([
        generateAiPosterPrompts(commonInput as GenerateAiPosterPromptsInput),
        generateAICaptionsAndHashtags(
          commonInput as GenerateAICaptionsAndHashtagsInput
        ),
      ]);

      if (!promptsResult || !captionsAndHashtagsResult) {
        throw new Error('Failed to generate initial content.');
      }

      // Step 2: Generate images based on selection
      const posterGenInput = {
        posterPrompts: promptsResult.promptsWithText,
        useAdvancedProvider,
        googleCloudAccessToken,
        googleCloudProjectId,
        geminiApiKey,
      };

      const photorealisticGenInput = {
        posterPrompts: promptsResult.promptsForPhotorealism,
        useAdvancedProvider,
        googleCloudAccessToken,
        googleCloudProjectId,
        geminiApiKey,
      };

      const imageGenerationPromises = [];
      if (genPosters) {
        imageGenerationPromises.push(generatePosters(posterGenInput));
      }
      if (genPhotorealistic) {
        imageGenerationPromises.push(
          generatePhotorealisticImages(photorealisticGenInput)
        );
      }
      
      const [postersResult, photorealisticImagesResult] = await Promise.all(imageGenerationPromises);

      const posterUrls = postersResult?.posterUrls ?? [];
      const photorealisticUrls = photorealisticImagesResult?.posterUrls ?? [];

      return {
        ...captionsAndHashtagsResult,
        posterUrls: genPosters ? posterUrls : [],
        photorealisticImageUrls: genPhotorealistic ? photorealisticUrls : [],
        campaignTitle: `${country}: ${splitByLines(destinations)[0]}`,
        country,
        destinations: splitByLines(destinations),
      };
    });

    const allGeneratedContent = await Promise.all(generationPromises);

    return { success: true, data: allGeneratedContent };
  } catch (error) {
    console.error('Error in generateContentAction:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'An unknown error occurred.',
    };
  }
}
