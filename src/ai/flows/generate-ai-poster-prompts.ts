'use server';
/**
 * @fileOverview This file defines a Genkit flow to generate AI poster prompts based on travel package details.
 *
 * The flow takes travel details as input and produces six distinct poster prompts, each designed to guide an AI image generator
 * towards creating visually appealing and text-free travel posters.
 *
 * @interface GenerateAiPosterPromptsInput - Defines the input schema for the flow.
 * @interface GenerateAiPosterPromptsOutput - Defines the output schema for the flow.
 * @function generateAiPosterPrompts - The main function that triggers the prompt generation flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAiPosterPromptsInputSchema = z.object({
  country: z.string().describe('The country the travel package is for.'),
  destinations: z.array(z.string()).describe('List of destinations covered in the package.'),
  price: z.string().describe('The price of the travel package.'),
  activities: z.array(z.string()).describe('List of activities included in the package.'),
  highlights: z.array(z.string()).optional().describe('Optional special highlights of the package.'),
});

export type GenerateAiPosterPromptsInput = z.infer<typeof GenerateAiPosterPromptsInputSchema>;

const GenerateAiPosterPromptsOutputSchema = z.object({
  prompts: z.array(z.string()).length(6).describe('An array of six AI poster prompts.'),
});

export type GenerateAiPosterPromptsOutput = z.infer<typeof GenerateAiPosterPromptsOutputSchema>;

export async function generateAiPosterPrompts(input: GenerateAiPosterPromptsInput): Promise<GenerateAiPosterPromptsOutput> {
  return generateAiPosterPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAiPosterPromptsPrompt',
  input: {schema: GenerateAiPosterPromptsInputSchema},
  output: {schema: GenerateAiPosterPromptsOutputSchema},
  prompt: `You are a creative director specializing in travel marketing. Generate six distinct poster prompts for a travel package, each optimized for AI image generation. The posters will be used on social media (Instagram and Facebook).

Package Details:
Country: {{{country}}}
Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Price: {{{price}}}
Activities: {{#each activities}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Highlights: {{#if highlights}}{{#each highlights}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}

Each prompt must:
1.  Describe a specific visual scene related to the destinations, activities or highlights.
2.  Include a theme: vibrant, luxury, adventure, honeymoon, or budget.
3.  Include a style: cinematic, travel poster, minimal, or modern.
4.  Strictly instruct: NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.
5. Focus on scenery, culture, and landscapes, with a vibrant, cinematic poster style.
6. Be optimized for a 4:5 ratio (Portrait Instagram format) and high-resolution output.

Output ONLY an array of 6 strings, each being a poster prompt.  Do not include any other text in your response.

Example Output:
[
  "Cinematic vista of the Eiffel Tower at sunset, vibrant theme, Parisian travel poster style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.",
  "Luxury beach resort in Bali, honeymoon theme, minimal style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.",
  "Adventure shot of hikers in the Swiss Alps, adventure theme, modern style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.",
  "Vibrant street market in Marrakech, vibrant theme, cinematic style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.",
  "Picturesque canals of Venice, romantic theme, travel poster style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS.",
  "Budget-friendly hostel in Bangkok, budget theme, minimal style. NO TEXT, NO WORDS, NO WATERMARKS, NO LOGOS."
]
`,
});

const generateAiPosterPromptsFlow = ai.defineFlow(
  {
    name: 'generateAiPosterPromptsFlow',
    inputSchema: GenerateAiPosterPromptsInputSchema,
    outputSchema: GenerateAiPosterPromptsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
