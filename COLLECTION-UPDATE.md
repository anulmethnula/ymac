# Collection image update

This branch updates the homepage collection cards only. The previous category links and product catalogue are preserved. The new lifestyle images are AI-generated category art, not photographs of verified individual product styles.

Copy the three optimized WebP files from the provided YMAC-Collection-Assets.zip into the repository's public/media/collections directory (men.webp, women.webp, kids.webp). Until the files are present, the cards use their existing category photos as a fallback. Do not replace actual product photos.

Run npm ci, npm run build and npm run dev using Node >=22.12.
