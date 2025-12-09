# **App Name**: AdPostGenius

## Core Features:

- Travel Package Input: Capture travel package details: country, destinations, price, activities, and highlights.
- AI Poster Prompt Generation: Generate six diverse poster prompts, including destination descriptions, themes (vibrant, luxury, adventure, etc.), and styles (cinematic, travel poster, minimal, modern). Instruct AI tool to strictly exclude text, words, watermarks, and logos.
- AI Caption & Hashtag Generation: Generate six attractive 2–3 line captions with hooks, benefits, and CTAs. Also, generate Instagram-optimized and Facebook-optimized hashtags, including travel, country, destination, trending, and low/medium competition tags. Ensure a balance for optimal reach.
- Poster Generation: Generate six posters in a 4:5 aspect ratio, using either the Imagen API (with Google Cloud Access Token & Project ID) or Gemini Image Generation (with Gemini API Key), ensuring no visible text and high resolution. Saves and allows the posters to be downloaded.
- Dashboard Overview: Provide a simple dashboard displaying recent generated posters, past campaigns, and download history for quick access and tracking.
- Content Delivery & Export: Display six poster thumbnails with corresponding captions and hashtags. Provide options to download all posters as a ZIP file, copy all captions, and copy all hashtags for efficient content management.
- Data storage: Storing travel package details and the images to Firestore.

## Style Guidelines:

- Primary color: A vibrant blue (#29ABE2) evoking a sense of adventure and travel.
- Background color: Light, desaturated blue (#E5F5FF) to create a clean and airy feel.
- Accent color: Yellow-orange (#F9A825), an analogous color to the primary, chosen for CTAs and highlights to draw attention.
- Body and headline font: 'PT Sans', a humanist sans-serif, chosen for its modern yet approachable aesthetic.
- Use clean, modern icons representing travel destinations, activities, and features.
- Employ a grid-based layout for a structured and organized display of input forms and generated content.
- Subtle transition animations to enhance user experience when generating content and navigating through the dashboard.