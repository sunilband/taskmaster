// Vercel provides the production domain at build time; set SITE_URL to use a different one.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = process.env.SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
export const TAGLINE = "Keep your tasks and notes in one place.";
