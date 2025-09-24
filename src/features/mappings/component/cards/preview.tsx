"use client";

import { LoadingButton } from "@/components/shared/loading-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ImageZoom } from "@/components/ui/shadcn-io/image-zoom";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useData } from "../../contexts";
import { ProgressDialog, ProgresssDialogRef } from "../layout";
import { CardWrapper } from "../layout/card-wrapper";

const Preview = () => {
  const { state, generateCertificate } = useData();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);

  const batchGenerationRef = useRef<ProgresssDialogRef | null>(null);

  // Memoized cleanup function
  const cleanupUrl = useCallback((url: string) => {
    try {
      URL.revokeObjectURL(url);
    } catch (err) {
      console.warn("Failed to revoke URL:", err);
    }
  }, []);

  const handleGeneratePreview = useCallback(async () => {
    if (!state.activeRowId || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      if (previewUrl) {
        cleanupUrl(previewUrl);
        setPreviewUrl(null);
      }

      const { url } = await generateCertificate({
        rowId: state.activeRowId,
        multiplier: 2,
      });

      setPreviewUrl(url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to generate preview";
      setError(message);
      console.error("Preview generation error:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [
    state.activeRowId,
    generateCertificate,
    previewUrl,
    cleanupUrl,
    isGenerating,
  ]);

  useEffect(() => {
    if (
      !state.loading &&
      state.activeRowId &&
      !previewUrl &&
      !isGenerating &&
      !error
    ) {
      handleGeneratePreview();
    }
  }, [
    state.loading,
    state.activeRowId,
    previewUrl,
    isGenerating,
    error,
    handleGeneratePreview,
  ]);

  useEffect(() => {
    if (previewUrl) {
      cleanupUrl(previewUrl);
      setPreviewUrl(null);
      setError(null);
    }
  }, [state.activeRowId, cleanupUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        cleanupUrl(previewUrl);
      }
    };
  }, [previewUrl, cleanupUrl]);

  return (
    <>
      <CardWrapper group="livePreview" className="space-y-2">
        {previewUrl ? (
          <ImageZoom>
            <div className="aspect-video overflow-hidden rounded-sm border bg-secondary">
              <Image
                width={200}
                height={150}
                className="h-full w-full object-contain shadow"
                src={previewUrl}
                alt="Template preview"
                draggable={false}
              />
            </div>
          </ImageZoom>
        ) : (
          <div className="aspect-video overflow-hidden rounded-sm border bg-secondary" />
        )}

        <LoadingButton
          onClick={handleGeneratePreview}
          disabled={!state.activeRowId}
          className="w-full"
          variant={error ? "destructive" : "default"}
          showLoader
          loading={isGenerating || state.loading}
          loadingLabel="Generating"
          label={error ? "Retry Generate" : "Generate Preview"}
        />

        <Button
          className="w-full"
          variant="secondary"
          disabled={!state.data.length}
          onClick={() => setShowAlert(true)}
        >
          Generate Certificates
        </Button>
      </CardWrapper>

      <AlertDialog open={showAlert} onOpenChange={(o) => !o && setShowAlert(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ready to generate certificates?</AlertDialogTitle>
            <AlertDialogDescription>
              A unique certificate will be created for each entry you've added.
              They will be saved and ready for you to manually issue from the
              Certificates page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button onClick={() => batchGenerationRef.current?.startUpload()}>
                Generate
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ProgressDialog ref={batchGenerationRef} />
    </>
  );
};

export { Preview };
