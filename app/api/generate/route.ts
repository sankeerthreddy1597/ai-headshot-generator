import { NextRequest, NextResponse } from "next/server";
import { fal, configureFalClient } from "@/lib/fal-client";

configureFalClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { image_url, background_style = "professional" } = body;

    if (!image_url) {
      return NextResponse.json(
        { error: "No image URL provided" },
        { status: 400 }
      );
    }

    // Submit the request to Fal AI queue
    const { request_id } = await fal.queue.submit(
      "fal-ai/image-apps-v2/headshot-photo",
      {
        input: {
          image_url,
          background_style,
        },
      }
    );

    return NextResponse.json({ request_id });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate headshot" },
      { status: 500 }
    );
  }
}