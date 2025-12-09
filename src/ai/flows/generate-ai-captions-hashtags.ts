'use server';
/**
 * @fileOverview Generates AI captions and hashtags for social media posts.
 *
 * - generateAICaptionsAndHashtags - A function that generates captions and hashtags.
 * - GenerateAICaptionsAndHashtagsInput - The input type for the generateAICaptionsAndHashtags function.
 * - GenerateAICaptionsAndHashtagsOutput - The return type for the generateAICaptionsAndHashtags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAICaptionsAndHashtagsInputSchema = z.object({
  country: z.string().describe('The country for the travel package.'),
  destinations: z.array(z.string()).describe('The destinations covered in the travel package.'),
  price: z.string().describe('The price of the travel package.'),
  activities: z.array(z.string()).describe('The activities included in the travel package.'),
  highlights: z.array(z.string()).optional().describe('Optional special highlights of the travel package.'),
  attractions: z.array(z.string()).optional().describe('Optional list of attractions.'),
});
export type GenerateAICaptionsAndHashtagsInput = z.infer<typeof GenerateAICaptionsAndHashtagsInputSchema>;

const GenerateAICaptionsAndHashtagsOutputSchema = z.object({
  captions: z.array(z.string()).describe('Nine attractive 2-3 line captions with hooks, benefits, and CTAs.'),
  instagramHashtags: z.array(z.string()).describe('Instagram-optimized hashtags.'),
  facebookHashtags: z.array(z.string()).describe('Facebook-optimized hashtags.'),
});
export type GenerateAICaptionsAndHashtagsOutput = z.infer<typeof GenerateAICaptionsAndHashtagsOutputSchema>;

export async function generateAICaptionsAndHashtags(input: GenerateAICaptionsAndHashtagsInput): Promise<GenerateAICaptionsAndHashtagsOutput> {
  return generateAICaptionsAndHashtagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAICaptionsAndHashtagsPrompt',
  input: {schema: GenerateAICaptionsAndHashtagsInputSchema},
  output: {schema: GenerateAICaptionsAndHashtagsOutputSchema},
  prompt: `You are a social media expert specializing in creating engaging content for travel businesses. Generate nine attractive 2-3 line captions with hooks, benefits, and CTAs, along with Instagram-optimized and Facebook-optimized hashtags for a travel package. The hashtags should include a mix of travel, country, destination, trending, and low/medium competition tags.

Country: {{{country}}}
Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Attractions: {{#if attractions}}{{#each attractions}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Not specified{{/if}}
Price: {{{price}}}
Activities: {{#each activities}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Highlights: {{#if highlights}}{{#each highlights}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}No special highlights{{/if}}

Output the 9 captions, instagram hashtags and facebook hashtags as a JSON object.`, 
});

const generateAICaptionsAndHashtagsFlow = ai.defineFlow(
  {
    name: 'generateAICaptionsAndHashtagsFlow',
    inputSchema: GenerateAICaptionsAndHashtagsInputSchema,
    outputSchema: GenerateAICaptionsAndHashtagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
