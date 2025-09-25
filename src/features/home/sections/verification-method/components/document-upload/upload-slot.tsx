"use client";

import { Dropzone } from "@/components/shared/dropzone";
import { useCallback, useRef } from "react";
import { useVerify } from "../../hooks/use-verify";
import { useVerifyStore } from "../../store/verifyStore";

const UploadSlot = () => {
  const dropzoneRef = useRef<React.ComponentRef<typeof Dropzone> | null>(null);
  const processing = useVerifyStore((s) => s.processing);
  const { processImage, processPDF } = useVerify();

  const handleFileUpload = useCallback(
    async (files: File[]) => {
      try {
        const file = files[0];
        if (file.name.endsWith(".pdf")) {
          await processPDF(file);
        } else if (file.name.endsWith(".png") || file.name.endsWith(".jpg")) {
          await processImage(file);
        }
      } catch (err) {
        dropzoneRef.current?.clearFiles();
      }
    },
    [processPDF, processImage],
  );

  return (
    <Dropzone
      accept={
        {
          "image/png": [".png"],
          "image/jpeg": [".jpg", ".jpeg"],
          "application/pdf": [".pdf"],
        } as const
      }
      maxFiles={1}
      maxSize={10 * 1024 ** 2}
      onFilesUpload={handleFileUpload}
      processing={processing}
      ref={dropzoneRef}
    />
  );
};

export { UploadSlot };
