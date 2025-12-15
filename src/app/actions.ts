'use server';

import {
  generateAICaptionsAndHashtags,
  type GenerateAICaptionsAndHashtagsInput,
} from '@/ai/flows/generate-ai-captions-hashtags';
import { generatePosters } from '@/ai/flows/generate-posters';
import { generatePhotorealisticImages } from '@/ai/flows/generate-photorealistic-images';
import type { GeneratedContent, GeneratedPrompts, PackageDetails, StoryPackageDetails, GeneratedStoryPrompts, GeneratedStoryContent } from '@/lib/definitions';
import { packageDetailsSchema, storyPackageDetailsSchema } from '@/lib/definitions';
import { generateAiPosterPrompts } from '@/ai/flows/generate-ai-poster-prompts';
import { generateStoryPrompts } from '@/ai/flows/generate-story-prompts';
import { generateStoryImages } from '@/ai/flows/generate-story-images';

function splitByLines(input: string): string[] {
  return input.split('\n').map((s) => s.trim()).filter(Boolean);
}

export async function generatePromptsAction(
  pkg: PackageDetails
): Promise<{ success: boolean; data?: GeneratedPrompts; error?: string }> {
  const validationResult = packageDetailsSchema.safeParse(pkg);

  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.flatten().fieldErrors.toString(),
    };
  }

  try {
    const { country, destinations, price, original_price, discount, duration, activities, highlights, attractions, posterCount } = pkg;
    
    const commonInput = {
      country,
      price,
      original_price,
      discount,
      duration,
      destinations: splitByLines(destinations),
      activities: splitByLines(activities),
      highlights: highlights ? splitByLines(highlights) : undefined,
      attractions: attractions ? splitByLines(attractions) : undefined,
      posterCount,
    };
    
    const prompts = await generateAiPosterPrompts(commonInput);

    return { success: true, data: prompts };
  } catch (error) {
    console.error('Error in generatePromptsAction:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred while generating prompts.',
    };
  }
}

export async function generateImagesAndCaptionsAction(
  pkg: PackageDetails,
  prompts: GeneratedPrompts
): Promise<{ success: boolean; data?: GeneratedContent[]; error?: string }> {
   const validationResult = packageDetailsSchema.safeParse(pkg);

  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.flatten().fieldErrors.toString(),
    };
  }
  
  try {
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

    // Captions can be generated in parallel with images
    const captionsAndHashtagsPromise = generateAICaptionsAndHashtags(
      commonInput as GenerateAICaptionsAndHashtagsInput
    );
      
    const imageGenPromises = [];

    if (genPosters) {
        const posterGenInput = {
            posterPrompts: prompts.promptsWithText,
            useAdvancedProvider,
            googleCloudAccessToken,
            googleCloudProjectId,
            geminiApiKey,
        };
        imageGenPromises.push(generatePosters(posterGenInput as any));
    }

    if (genPhotorealistic) {
        const photorealisticGenInput = {
            posterPrompts: prompts.promptsForPhotorealism,
            useAdvancedProvider,
            googleCloudAccessToken,
            googleCloudProjectId,
            geminiApiKey,
        };
        imageGenPromises.push(generatePhotorealisticImages(photorealisticGenInput));
    }
      
    const [captionsAndHashtagsResult, ...imageResults] = await Promise.all([
      captionsAndHashtagsPromise,
      ...imageGenPromises,
    ]);

    if (!captionsAndHashtagsResult) {
        throw new Error('Failed to generate captions and hashtags.');
    }

    let postersResult, photorealisticImagesResult;
    if(genPosters && genPhotorealistic) {
        [postersResult, photorealisticImagesResult] = imageResults;
    } else if (genPosters) {
        [postersResult] = imageResults;
    } else if (genPhotorealistic) {
        [photorealisticImagesResult] = imageResults;
    }

    const posterUrls = postersResult?.posterUrls ?? [];
    const photorealisticUrls = photorealisticImagesResult?.posterUrls ?? [];

    const finalResult = {
      ...captionsAndHashtagsResult,
      posterUrls: genPosters ? posterUrls : [],
      photorealisticImageUrls: genPhotorealistic ? photorealisticUrls : [],
      campaignTitle: `${country}: ${splitByLines(destinations)[0]}`,
      country,
      destinations: splitByLines(destinations),
    };

    // Wrap in an array to match the expected return type
    return { success: true, data: [finalResult] };
  } catch (error) {
    console.error('Error in generateImagesAndCaptionsAction:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'An unknown error occurred.',
    };
  }
}

export async function generateStoryPromptsAction(
  details: StoryPackageDetails
): Promise<{ success: boolean; data?: GeneratedStoryPrompts; error?: string }> {
  const validationResult = storyPackageDetailsSchema.safeParse(details);
  if (!validationResult.success) {
    return { success: false, error: validationResult.error.flatten().fieldErrors.toString() };
  }
  try {
    const prompts = await generateStoryPrompts(details);
    return { success: true, data: prompts };
  } catch (error) {
    console.error('Error in generateStoryPromptsAction:', error);
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}

export async function generateStoryImagesAction(
  prompts: string[],
  country: string,
): Promise<{ success: boolean; data?: GeneratedStoryContent; error?: string }> {
  try {
    const { imageUrls } = await generateStoryImages({ prompts });
    return { success: true, data: { imageUrls, country } };
  } catch (error) {
    console.error('Error in generateStoryImagesAction:', error);
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}
