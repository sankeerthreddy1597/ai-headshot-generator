"use client";

import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface GenerationProgressProps {
  status: string;
  progress?: number;
}

export function GenerationProgress({
  status,
  progress = 0,
}: GenerationProgressProps) {
  const getStatusMessage = () => {
    switch (status) {
      case "IN_QUEUE":
        return "Your request is in queue...";
      case "IN_PROGRESS":
        return "Generating your headshot...";
      case "COMPLETED":
        return "Generation complete!";
      default:
        return "Processing...";
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-lg font-medium">{getStatusMessage()}</p>
      </div>
      <Progress value={progress} className="w-full" />
    </div>
  );
}