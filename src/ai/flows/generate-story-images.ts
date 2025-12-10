
'use server';

/**
 * @fileOverview Flow for generating a sequence of story images from prompts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateStoryImagesInputSchema = z.object({
  prompts: z.array(z.string()).describe('Array of detailed prompts for story image generation.'),
});

export type GenerateStoryImagesInput = z.infer<typeof GenerateStoryImagesInputSchema>;

const GenerateStoryImagesOutputSchema = z.object({
  imageUrls: z.array(z.string()).describe('URLs of the generated story images.'),
});

export type GenerateStoryImagesOutput = z.infer<typeof GenerateStoryImagesOutputSchema>;

export async function generateStoryImages(input: GenerateStoryImagesInput): Promise<GenerateStoryImagesOutput> {
  return generateStoryImagesFlow(input);
}

const generateStoryImagesFlow = ai.defineFlow(
  {
    name: 'generateStoryImagesFlow',
    inputSchema: GenerateStoryImagesInputSchema,
    outputSchema: GenerateStoryImagesOutputSchema,
  },
  async ({ prompts }) => {
    const imageUrls: string[] = [];

    const promises = prompts.map((prompt) => {
      return ai.generate({
        model: 'googleai/gemini-2.5-flash-image-preview',
        prompt: [{ text: prompt }],
        config: {
          responseModalities: ['IMAGE'],
        },
      });
    });

    const results = await Promise.allSettled(promises);

    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.media?.url) {
        imageUrls.push(result.value.media.url);
      } else {
        console.error(`Failed to generate story image for prompt ${index}:`, result.status === 'rejected' ? result.reason : 'No media URL found');
        imageUrls.push(`https://placehold.co/1080x1920/EEE/31343C?text=Image+${index+1}+Failed`);
      }
    });

    return { imageUrls };
  }
);
