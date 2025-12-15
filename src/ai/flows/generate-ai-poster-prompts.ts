'use server';
/**
 * @fileOverview This file defines a Genkit flow to generate AI poster prompts based on travel package details.
 *
 * The flow takes travel details as input and produces nine distinct poster prompts, each designed to guide an AI image generator
 * towards creating visually appealing travel posters that include text. An additional 6 prompts are generated for photorealistic images without text.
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
  price: z.string().describe('The discounted price of the travel package in INR.'),
  original_price: z.string().optional().describe('The original price of the travel package in INR.'),
  discount: z.string().optional().describe('The discount percentage.'),
  duration: z.string().optional().describe('The duration of the package.'),
  activities: z.array(z.string()).describe('List of activities included in the package.'),
  highlights: z.array(z.string()).optional().describe('Optional special highlights of the package.'),
  attractions: z.array(z.string()).optional().describe('Optional list of attractions.'),
  posterCount: z.enum(['3', '6', '9']).describe('The number of posters with text to generate.'),
});

export type GenerateAiPosterPromptsInput = z.infer<typeof GenerateAiPosterPromptsInputSchema>;

const GenerateAiPosterPromptsOutputSchema = z.object({
  promptsWithText: z.array(z.string()).describe('An array of detailed AI poster prompts that include text.'),
  promptsForPhotorealism: z.array(z.string()).length(6).describe('An array of six AI poster prompts for generating photorealistic images without text.'),
});

export type GenerateAiPosterPromptsOutput = z.infer<typeof GenerateAiPosterPromptsOutputSchema>;

export async function generateAiPosterPrompts(input: GenerateAiPosterPromptsInput): Promise<GenerateAiPosterPromptsOutput> {
  return generateAiPosterPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAiPosterPromptsPrompt',
  input: {schema: GenerateAiPosterPromptsInputSchema},
  output: {schema: GenerateAiPosterPromptsOutputSchema},
  prompt: `You are a creative director specializing in travel marketing. Based on the package details below, generate two sets of prompts for an AI image generator.

**CRITICAL INSTRUCTION**: All prices are in INR. When you include a price in any text element of a poster, you MUST format it with the Rupee symbol (₹) and Indian comma style (e.g., ₹1,87,000).

Package Details:
Country: {{{country}}}
Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Attractions: {{#if attractions}}{{#each attractions}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Not specified{{/if}}
Discounted Price: {{{price}}}
Original Price: {{#if original_price}}{{{original_price}}}{{else}}Not specified{{/if}}
Discount: {{#if discount}}{{{discount}}}{{else}}Not specified{{/if}}
Duration: {{#if duration}}{{{duration}}}{{else}}Not specified{{/if}}
Activities: {{#each activities}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Highlights: {{#if highlights}}{{#each highlights}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}

First, generate a set of {{{posterCount}}} creative and diverse poster prompts that include text. The prompts should follow different themes (Modern, Adventure, Luxury, Discount, Tropical, Group, Nightlife, Romantic). Each prompt must describe a complete travel poster design, including a hero image, typography, color palette, and specific text elements. The placeholders for "Agency Contact Info" should be filled with "Visit: PassportAdventures, Contact: 9910565588".

**CRITICAL PRICING INSTRUCTION:** When generating prompts that include pricing, create a visual hierarchy. The 'original_price' should be rendered in a slightly smaller font with a visible **red strikethrough**. The 'price' (the discounted price) should be larger and more prominent. The 'discount' percentage should also be clearly visible, perhaps in a badge or starburst.

Here is an example of a single, well-structured prompt for a travel package to Italy. Use this as a guide for the structure and detail for each of the prompts you generate for the user's package details:

"Design a vibrant travel poster for '{{{country}}} Cultural Immersion'.
Main Theme: Modern and vibrant holiday vibes with scenic landscapes.
Highlight the destinations: {{#each destinations}}{{{this}}}{{#unless @last}} - {{/unless}}{{/each}}.
Showcase attractions: {{#if attractions}}{{#each attractions}}{{{this}}}{{#unless @last}} | {{/unless}}{{/each}}{{else}}Cultural landmarks{{/if}}.
Design Style: Modern travel agency poster style with bold typography and bright colors (e.g., blue, turquoise, gold, white). Include travel elements like an abstract airplane, suitcase, or icons for hotels, flights, and tours.
Poster Content:
- Title: '{{{country}}} Cultural Immersion'
- Subheading: '{{#each destinations}}{{{this}}}{{#unless @last}} - {{/unless}}{{/each}}'
- Duration: '{{{duration}}}'
- Price Block: 
    - Original Price (with red strikethrough): '₹{{{original_price}}}'
    - Discounted Price (larger font): 'Now Only ₹{{{price}}}!'
    - Discount Badge: 'SAVE {{{discount}}}'
- Attractions section: '{{#if attractions}}{{#each attractions}}{{{this}}}{{#unless @last}} | {{/unless}}{{/each}}{{else}}Explore top sights{{/if}}'
- Call to Action: 'Book Your Tickets Now!'
- Agency Contact Info: 'Visit: PassportAdventures, Contact: 9910565588'
Layout: Large hero image of the primary destination at the top. Three circular frames below for other destinations. Bottom section with package highlights and contact info. Clean, professional, and eye-catching.
Format: High-resolution poster, 4:5 ratio."

Second, generate a set of 6 prompts for creating text-free, photorealistic images. These should focus on specific, vivid scenes based on the provided attractions and destinations. Describe the scene, lighting, style, and camera details.

Here is an example for one photorealistic prompt:
"Photorealistic image of the Amalfi Coast at golden hour, showcasing the colorful cliffside houses of Positano. A classic Italian convertible speeds along the winding road, with the Tyrrhenian Sea sparkling in the background. Tourists are visible taking photos from a scenic overlook. Hyper-detailed, cinematic lighting, shot on Portra 400 film, 4K resolution. NO TEXT, NO WATERMARKS, NO LOGOS."

Output ONLY a JSON object with two keys: 'promptsWithText' (an array of {{{posterCount}}} strings) and 'promptsForPhotorealism' (an array of 6 strings).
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
    if (output) {
      output.promptsWithText = output.promptsWithText.slice(0, parseInt(input.posterCount, 10));
    }
    return output!;
  }
);
