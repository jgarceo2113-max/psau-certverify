// ProgressDialog.tsx
"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { forwardRef, useImperativeHandle } from "react";
import { useBatchGeneration } from "../../lib/hooks/use-batch-generation";
import { ProgressDialogRef } from "../../lib/types";

const ProgressDialog = forwardRef<ProgressDialogRef>((_, ref) => {
  const { batchState, startBatchGeneration, handleClose } =
    useBatchGeneration();

  useImperativeHandle(
    ref,
    () => ({
      startUpload: startBatchGeneration,
    }),
    [startBatchGeneration],
  );

  // Find the last failed certificate
  const lastFailedCertificate = batchState.completedCertificates
    .slice()
    .reverse()
    .find((cert) => !cert.success);

  return (
    <AlertDialog open={batchState.isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {batchState.isGenerating
              ? "Generating Certificates"
              : "Generation Complete"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {batchState.isGenerating ? (
              `Processing ${batchState.completed} of ${batchState.total} certificates (${batchState.progress}%)`
            ) : (
              <>
                <p className="mb-2">
                  Generated {batchState.completedCertificates.length} of{" "}
                  {batchState.total} certificates.
                </p>
                {batchState.failedRows.length > 0 ? (
                  <>
                    <p className="text-destructive">
                      Failed: {batchState.failedRows.length} certificates
                    </p>
                    {lastFailedCertificate && (
                      <p className="text-destructive text-sm mt-1">
                        Last error:{" "}
                        {lastFailedCertificate.error || "Unknown error"}
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    Successfully generated all {batchState.total} certificates.
                  </p>
                )}
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {batchState.isGenerating && (
          <div className="space-y-2">
            <Progress value={batchState.progress} className="w-full" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{batchState.completed} completed</span>
              <span>{batchState.total - batchState.completed} remaining</span>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogAction
            disabled={batchState.isGenerating}
            className="w-full"
          >
            {batchState.isGenerating ? "Generating..." : "Close"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
});

ProgressDialog.displayName = "ProgressDialog";

export { ProgressDialog };
