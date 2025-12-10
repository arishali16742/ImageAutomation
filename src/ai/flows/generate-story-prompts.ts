
'use server';
/**
 * @fileOverview Generates prompts for a visual travel story based on a detailed itinerary.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ItineraryDaySchema = z.object({
  title: z.string().optional(),
  activities: z.string().optional(),
});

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

function constructItinerary(input: StoryPackageDetailsInput) {
    let itinerary = '';
    for (let i = 1; i <= 7; i++) {
        const dayTitle = input[`day_${i}_title` as keyof typeof input];
        const dayActivities = input[`day_${i}_activities` as keyof typeof input];
        if (dayTitle && dayActivities) {
            itinerary += `Day ${i}: ${dayTitle} - Activities: ${dayActivities}\\n`;
        }
    }
    return itinerary;
}


export async function generateStoryPrompts(input: StoryPackageDetailsInput): Promise<GenerateStoryPromptsOutput> {
  return generateStoryPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStoryPromptsPrompt',
  input: { schema: StoryPackageDetailsSchema },
  output: { schema: GenerateStoryPromptsOutputSchema },
  prompt: `You are an expert travel content creator. Your task is to generate a series of image prompts for a social media story based on the provided travel itinerary. The number of images depends on the trip duration: 5 images for a 3-day trip, 7 for a 5-day trip, and 9 for a 7-day trip.

The story must have a clear narrative arc:
1.  **The Hook (First Image):** This should be a captivating cover image. It must include the main package title and a catchy tagline. The image should be a stunning, iconic shot of the destination country.
2.  **The Itinerary (Intermediate Images):** Each of these images should represent a specific day or a key activity from the itinerary. The image must have a text overlay with the Day number, a title for the day, and a short, engaging description of the activities. The visual should be a photorealistic depiction of one of the key activities or locations for that day.
3.  **The Call to Action (Last Image):** This final image is for closing the sale. It should summarize the key highlights, list the price (with and without flights), mention included activities, and have a clear call to action with contact information.

**IMAGE STYLE:** All images must be photorealistic, vibrant, and cinematic. The aspect ratio must be 9:16 for a vertical story format. The text overlay should be stylish, legible, and well-placed, not obscuring the main subject of the image.

**CONTACT INFO FOR LAST IMAGE:**
- Visit: PassportAdventures
- Contact: 9910565588

**PACKAGE DETAILS PROVIDED:**
- Duration: {{{duration}}} days
- Country: {{{country}}}
- Package Title: {{{package_title}}}
- Destinations: {{{destinations}}}
- Price With Flights: {{{price_with_flights}}}
- Price Without Flights: {{{price_without_flights}}}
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
