"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImagePreviewProps {
  imageUrl: string;
  onRemove: () => void;
}

export function ImagePreview({ imageUrl, onRemove }: ImagePreviewProps) {
  return (
    <div className="relative inline-block">
      <div className="relative w-64 h-64 rounded-lg overflow-hidden border-2 border-gray-200">
        <Image
          src={imageUrl}
          alt="Preview"
          fill
          className="object-cover"
        />
      </div>
      <Button
        onClick={onRemove}
        variant="destructive"
        size="icon"
        className="absolute -top-2 -right-2 rounded-full"
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}