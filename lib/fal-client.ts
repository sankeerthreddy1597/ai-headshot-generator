import { fal } from "@fal-ai/client";

// Configure the Fal AI client with your API key
export function configureFalClient() {
  fal.config({
    credentials: process.env.FAL_KEY,
  });
}

export { fal };