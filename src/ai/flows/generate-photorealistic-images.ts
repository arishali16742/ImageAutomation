
'use server';

/**
 * @fileOverview Flow for generating photorealistic travel images using AI.
 *
 * - generatePhotorealisticImages - Generates images based on user-provided prompts.
 * - GeneratePhotorealisticImagesInput - Input type for the generatePhotorealisticImages function.
 * - GeneratePhotorealisticImagesOutput - Return type for the generatePhotorealisticImages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePhotorealisticImagesInputSchema = z.object({
  useAdvancedProvider: z.boolean().optional().default(false),
  googleCloudAccessToken: z.string().optional().describe('Google Cloud Access Token (if using advanced provider).'),
  googleCloudProjectId: z.string().optional().describe('Google Cloud Project ID (if using advanced provider).'),
  geminiApiKey: z.string().optional().describe('Gemini API Key (if not using advanced provider).'),
  posterPrompts: z.array(z.string()).describe('Array of photorealistic prompts.'),
});

export type GeneratePhotorealisticImagesInput = z.infer<typeof GeneratePhotorealisticImagesInputSchema>;

const GeneratePhotorealisticImagesOutputSchema = z.object({
  posterUrls: z.array(z.string()).describe('URLs of the generated photorealistic images.'),
});

export type GeneratePhotorealisticImagesOutput = z.infer<typeof GeneratePhotorealisticImagesOutputSchema>;

export async function generatePhotorealisticImages(input: GeneratePhotorealisticImagesInput): Promise<GeneratePhotorealisticImagesOutput> {
  return generatePhotorealisticImagesFlow(input);
}

const generatePhotorealisticImagesFlow = ai.defineFlow(
  {
    name: 'generatePhotorealisticImagesFlow',
    inputSchema: GeneratePhotorealisticImagesInputSchema,
    outputSchema: GeneratePhotorealisticImagesOutputSchema,
  },
  async input => {
    const { posterPrompts } = input;

    const posterUrls: string[] = [];
    const promises = posterPrompts.map(prompt => {
        return ai.generate({
          model: 'googleai/gemini-2.5-flash-image-preview',
           prompt: [
            { text: prompt }
          ],
          config: {
            responseModalities: ['IMAGE'],
          },
        });
    });

    const results = await Promise.allSettled(promises);

    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.media?.url) {
        posterUrls.push(result.value.media.url);
      } else {
        console.error(`Failed to generate image for prompt ${index}:`, result.status === 'rejected' ? result.reason: 'No media URL found');
        posterUrls.push(`https://placehold.co/600x750/EEE/31343C?text=Generation+Failed`);
      }
    });
    
    return { posterUrls };
  }
);
