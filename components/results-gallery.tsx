"use client";

import Image from "next/image";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ResultImage {
  url: string;
  width?: number;
  height?: number;
}

interface ResultsGalleryProps {
  images: ResultImage[];
}

export function ResultsGallery({ images }: ResultsGalleryProps) {
  const handleDownload = async (url: string, index: number) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `headshot-${index + 1}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Your Professional Headshots
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {images.map((image, index) => (
          <Card key={index} className="overflow-hidden">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={image.url}
                alt={`Headshot ${index + 1}`}
                fill
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <Button
                onClick={() => handleDownload(image.url, index)}
                className="w-full"
                variant="default"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Image
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}