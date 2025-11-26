"use client";

import { useState } from "react";
import { UploadZone } from "@/components/upload-zone";
import { ImagePreview } from "@/components/image-preview";
import { GenerationProgress } from "@/components/generation-progress";
import { ResultsGallery } from "@/components/results-gallery";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Stage = "upload" | "generating" | "complete";

export default function Home() {
  const [stage, setStage] = useState<Stage>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [backgroundStyle, setBackgroundStyle] = useState("professional");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [resultImages, setResultImages] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setStage("generating");
    setProgress(10);

    try {
      // Step 1: Upload file
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Upload failed");

      const { url: imageUrl } = await uploadRes.json();
      setProgress(30);

      // Step 2: Start generation
      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: imageUrl,
          background_style: backgroundStyle,
        }),
      });

      if (!generateRes.ok) throw new Error("Generation failed");

      const { request_id } = await generateRes.json();
      setProgress(50);

      // Step 3: Poll for status
      pollStatus(request_id);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to generate headshot. Please try again.");
      setStage("upload");
      setIsProcessing(false);
    }
  };

  const pollStatus = async (reqId: string) => {
    const interval = setInterval(async () => {
      try {
        const statusRes = await fetch("/api/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ request_id: reqId }),
        });

        if (!statusRes.ok) throw new Error("Status check failed");

        const statusData = await statusRes.json();
        setStatus(statusData.status);

        if (statusData.status === "IN_PROGRESS") {
          setProgress(70);
        }

        if (statusData.status === "COMPLETED") {
          clearInterval(interval);
          setProgress(90);
          await fetchResult(reqId);
        }
      } catch (error) {
        console.error("Polling error:", error);
        clearInterval(interval);
        toast.error("Failed to check generation status.");
        setStage("upload");
        setIsProcessing(false);
      }
    }, 2000);
  };

  const fetchResult = async (reqId: string) => {
    try {
      const resultRes = await fetch("/api/result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: reqId }),
      });

      if (!resultRes.ok) throw new Error("Failed to fetch result");

      const result = await resultRes.json();
      setResultImages(result.data.images);
      setProgress(100);
      setStage("complete");
      setIsProcessing(false);

      toast.success("Your headshots are ready!");
    } catch (error) {
      console.error("Result error:", error);
      toast.error("Failed to retrieve results.");
      setStage("upload");
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setStage("upload");
    setSelectedFile(null);
    setPreviewUrl("");
    setProgress(0);
    setStatus("");
    setResultImages([]);
    setIsProcessing(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            AI Headshot Generator
          </h1>
          <p className="text-gray-600 text-lg">
            Transform your photo into a professional headshot
          </p>
        </div>

        <Card className="p-8">
          {stage === "upload" && (
            <div className="space-y-6">
              {!selectedFile ? (
                <UploadZone
                  onFileSelect={handleFileSelect}
                  disabled={isProcessing}
                />
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-center">
                    <ImagePreview
                      imageUrl={previewUrl}
                      onRemove={handleRemoveImage}
                    />
                  </div>

                  <div className="max-w-xs mx-auto">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Background Style
                    </label>
                    <Select
                      value={backgroundStyle}
                      onValueChange={setBackgroundStyle}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professional">
                          Professional
                        </SelectItem>
                        <SelectItem value="corporate">Corporate</SelectItem>
                        <SelectItem value="clean">Clean</SelectItem>
                        <SelectItem value="gradient">Gradient</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-center">
                    <Button
                      onClick={handleGenerate}
                      size="lg"
                      className="w-full max-w-xs"
                      disabled={isProcessing}
                    >
                      Generate Headshot
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {stage === "generating" && (
            <div className="py-12">
              <GenerationProgress status={status} progress={progress} />
            </div>
          )}

          {stage === "complete" && (
            <div className="space-y-6">
              <ResultsGallery images={resultImages} />
              <div className="flex justify-center">
                <Button onClick={handleReset} variant="outline" size="lg">
                  Generate Another
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}