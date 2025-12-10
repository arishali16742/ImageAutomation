
'use server';
/**
 * @fileOverview Generates prompts for a visual travel story based on a detailed itinerary.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const StoryPackageDetailsSchema = z.object({
  country: z.string(),
  package_title: z.string(),
  destinations: z.string(),
  price_with_flights: z.string(),
  price_without_flights: z.string(),
  attractions: z.string().optional(),
  activities: z.string().optional(),
  day_1_title: z.string().optional(),
  day_1_activities: z.string().optional(),
  day_2_title: z.string().optional(),
  day_2_activities: z.string().optional(),
  day_3_title: z.string().optional(),
  day_3_activities: z.string().optional(),
  day_4_title: z.string().optional(),
  day_4_activities: z.string().optional(),
  day_5_title: z.string().optional(),
  day_5_activities: z.string().optional(),
  day_6_title: z.string().optional(),
  day_6_activities: z.string().optional(),
  day_7_title: z.string().optional(),
  day_7_activities: z.string().optional(),
  duration: z.enum(['3', '5', '7']),
});

export type StoryPackageDetailsInput = z.infer<typeof StoryPackageDetailsSchema>;

const GenerateStoryPromptsOutputSchema = z.object({
  prompts: z.array(z.string()).describe('An array of prompts for generating story images.'),
});

export type GenerateStoryPromptsOutput = z.infer<typeof GenerateStoryPromptsOutputSchema>;

export async function generateStoryPrompts(input: StoryPackageDetailsInput): Promise<GenerateStoryPromptsOutput> {
  return generateStoryPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStoryPromptsPrompt',
  input: { schema: StoryPackageDetailsSchema },
  output: { schema: GenerateStoryPromptsOutputSchema },
  prompt: `You are an expert travel content creator. Your task is to generate a series of image prompts for a social media story based on the provided travel itinerary. The number of images depends on the trip duration: 5 images for a 3-day trip, 7 for a 5-day trip, and 9 for a 7-day trip.

All prices are in INR. When you include a price in any text overlay, you MUST format it with the Rupee symbol (₹) and Indian comma style (e.g., ₹1,87,000).

The story must have a clear narrative arc:

**1. The Hook (First Image Prompt):**
Create a prompt for a captivating, visually stunning cover image. It must include the main package title and a catchy tagline. The image should be an iconic, photorealistic shot of the destination country. The prompt must specify a text overlay with the following details:
- Main Title: The package title.
- Country Name.
- Activities: "Many activities included!"
- Attractions List: A formatted list of the main attractions.
- Footer Section with icons for flight, hotel, and activities:
  - Row 1: "Package with Flights from ₹{{{price_with_flights}}} | Package without Flights from ₹{{{price_without_flights}}}".
  - Row 2: "Passport Adventures | Contact: 9910565588"

**2. The Itinerary (Intermediate Image Prompts):**
Generate prompts for each day of the itinerary (adjusting for the total duration). Each prompt should describe a photorealistic image representing a key activity or location for that day. The image must have a stylish text overlay with the Day number, a title for the day, and a short, engaging description of the day's activities.

**3. The Call to Action (Last Image Prompt):**
Create a prompt for a final, poster-like image to close the sale. This image should be romantic, attractive, and have a strong hook. It should summarize the key highlights of the trip. The prompt must specify a text overlay with the following details:
- Main Title: An exciting call to action like "Your Dream Escape Awaits!"
- Key Highlights: A brief list of 3-4 top highlights from the trip.
- Footer Section with icons for flight, hotel, and activities:
  - Row 1: "Book with flights from ₹{{{price_with_flights}}} or without flights from ₹{{{price_without_flights}}}".
  - Row 2: "Passport Adventures | Contact: 9910565588"

**IMAGE STYLE FOR ALL PROMPTS:** All images must be photorealistic, vibrant, and cinematic. The aspect ratio must be 9:16 for a vertical story format. The text overlay should be stylish, legible, and well-placed, not obscuring the main subject of the image.

**PACKAGE DETAILS PROVIDED:**
- Duration: {{{duration}}} days
- Country: {{{country}}}
- Package Title: {{{package_title}}}
- Destinations: {{{destinations}}}
- Price With Flights: INR {{{price_with_flights}}}
- Price Without Flights: INR {{{price_without_flights}}}
- Key Attractions: {{{attractions}}}
- General Activities: {{{activities}}}
- Daily Itinerary:
  - Day 1: {{{day_1_title}}} - Activities: {{{day_1_activities}}}
  - Day 2: {{{day_2_title}}} - Activities: {{{day_2_activities}}}
  - Day 3: {{{day_3_title}}} - Activities: {{{day_3_activities}}}
  - Day 4: {{{day_4_title}}} - Activities: {{{day_4_activities}}}
  - Day 5: {{{day_5_title}}} - Activities: {{{day_5_activities}}}
  - Day 6: {{{day_6_title}}} - Activities: {{{day_6_activities}}}
  - Day 7: {{{day_7_title}}} - Activities: {{{day_7_activities}}}

Based on these details, generate the exact number of prompts required for the specified duration.
Output ONLY a JSON object with a single key 'prompts', which is an array of strings. Do not include any other text or explanation.`,
});


const generateStoryPromptsFlow = ai.defineFlow(
  {
    name: 'generateStoryPromptsFlow',
    inputSchema: StoryPackageDetailsSchema,
    outputSchema: GenerateStoryPromptsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
