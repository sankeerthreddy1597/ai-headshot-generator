import { NextRequest, NextResponse } from "next/server";
import { fal, configureFalClient } from "@/lib/fal-client";

configureFalClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { request_id } = body;

    if (!request_id) {
      return NextResponse.json(
        { error: "No request ID provided" },
        { status: 400 }
      );
    }

    // Get the final result
    const result = await fal.queue.result(
      "fal-ai/image-apps-v2/headshot-photo",
      {
        requestId: request_id,
      }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Result error:", error);
    return NextResponse.json(
      { error: "Failed to get result" },
      { status: 500 }
    );
  }
}