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

    // Check the status of the request
    const status = await fal.queue.status(
      "fal-ai/image-apps-v2/headshot-photo",
      {
        requestId: request_id,
        logs: true,
      }
    );

    return NextResponse.json(status);
  } catch (error) {
    console.error("Status error:", error);
    return NextResponse.json(
      { error: "Failed to check status" },
      { status: 500 }
    );
  }
}