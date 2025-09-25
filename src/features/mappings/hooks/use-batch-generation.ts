// useBatchGeneration.ts
import { ID } from "appwrite";
import { revalidatePath } from "next/cache";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BATCH_DELAY,
  CHUNK_SIZE,
  MAX_CONSECUTIVE_FAILURES,
} from "../constants";
import { useData } from "../contexts";
import { BatchState, StorageResult } from "../type";
import { createUrlManager } from "../utils/url";

export const useBatchGeneration = () => {
  const { state, generateCertificate } = useData();
  const [batchState, setBatchState] = useState<BatchState>({
    isOpen: false,
    isGenerating: false,
    progress: 0,
    completed: 0,
    total: 0,
    failedRows: [],
    completedCertificates: [],
    consecutiveFailures: 0,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const { cleanupUrl, cleanupAllUrls, addUrl } = createUrlManager();

  const resetToDefaults = useCallback(() => {
    cleanupAllUrls();
    setBatchState({
      isOpen: true,
      isGenerating: true,
      progress: 0,
      completed: 0,
      total: state.data.length,
      failedRows: [],
      completedCertificates: [],
      consecutiveFailures: 0,
    });
  }, [state.data.length, cleanupAllUrls]);

  const updateProgress = useCallback(
    (
      completed: number,
      total: number,
      newResult?: StorageResult,
      failedRowId?: string,
      consecutiveFailures?: number,
    ) => {
      setBatchState((prev) => {
        const newState = {
          ...prev,
          completed,
          progress: Math.round((completed / total) * 100),
          completedCertificates: newResult
            ? [...prev.completedCertificates, newResult]
            : prev.completedCertificates,
          failedRows: failedRowId
            ? [...prev.failedRows, failedRowId]
            : prev.failedRows,
          consecutiveFailures:
            consecutiveFailures !== undefined
              ? consecutiveFailures
              : prev.consecutiveFailures,
          isGenerating: completed < total,
        };
        console.log("updateProgress:", {
          completed,
          total,
          isGenerating: newState.isGenerating,
        }); // Debug log
        return newState;
      });
    },
    [],
  );

  const processChunk = useCallback(
    async (
      rows: typeof state.data,
      startIndex: number,
      chunkSize: number,
      completed: number,
      currentConsecutiveFailures: number,
    ) => {
      const chunk = rows.slice(startIndex, startIndex + chunkSize);
      let localConsecutiveFailures = currentConsecutiveFailures;

      const promises = chunk.map(async (row, index) => {
        try {
          const certificateId = ID.unique();
          console.log("Generated certificateId:", certificateId);
          const generationResult = await generateCertificate({
            rowId: row.id,
            id: certificateId,
            multiplier: 4,
          });

          addUrl(generationResult.url);
          const response = await fetch(generationResult.url);
          if (!response.ok) {
            throw new Error(`Failed to fetch blob: ${response.statusText}`);
          }
          const blob = await response.blob();
          const formData = new FormData();
          formData.append("file", blob, `${certificateId}.png`);
          formData.append("id", certificateId);
          formData.append("recipientName", generationResult.meta.recipientName);
          formData.append(
            "recipientEmail",
            generationResult.meta.recipientEmail,
          );

          const uploadResponse = await fetch("/api/certificates/upload", {
            method: "POST",
            body: formData,
          });

          const storageResult: StorageResult = await uploadResponse.json();

          setTimeout(() => cleanupUrl(generationResult.url), 1000);
          const newCompleted = completed + index + 1;

          if (storageResult.success) {
            localConsecutiveFailures = 0;
            updateProgress(
              newCompleted,
              rows.length,
              storageResult,
              undefined,
              localConsecutiveFailures,
            );
          } else {
            localConsecutiveFailures++;
            updateProgress(
              newCompleted,
              rows.length,
              storageResult,
              row.id,
              localConsecutiveFailures,
            );
          }

          return {
            success: storageResult.success,
            consecutiveFailures: localConsecutiveFailures,
          };
        } catch (err) {
          console.error("Generation failed for row:", row.id, err);
          localConsecutiveFailures++;
          const newCompleted = completed + index + 1;
          const errorResult: StorageResult = {
            certificateId: row.id,
            imageFileId: "",
            success: false,
            error: err instanceof Error ? err.message : "Generation failed",
          };
          updateProgress(
            newCompleted,
            rows.length,
            errorResult,
            row.id,
            localConsecutiveFailures,
          );
          return {
            success: false,
            consecutiveFailures: localConsecutiveFailures,
          };
        }
      });

      const results = await Promise.all(promises);
      const maxConsecutiveFailures = Math.max(
        ...results.map((r) => r.consecutiveFailures),
      );
      const shouldStop = maxConsecutiveFailures >= MAX_CONSECUTIVE_FAILURES;

      return {
        completed: completed + chunk.length,
        consecutiveFailures: maxConsecutiveFailures,
        shouldStop,
      };
    },
    [generateCertificate, updateProgress, cleanupUrl, addUrl],
  );

  const startBatchGeneration = useCallback(async () => {
    if (!state.data.length) {
      setBatchState((prev) => {
        console.log("Empty data, setting isGenerating to false");
        return { ...prev, isGenerating: false };
      });
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    resetToDefaults();

    try {
      const rows = state.data;
      let completed = 0;
      let consecutiveFailures = 0;

      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        if (controller.signal.aborted) {
          console.log("Batch generation aborted");
          setBatchState((prev) => ({ ...prev, isGenerating: false }));
          return;
        }

        const result = await processChunk(
          rows,
          i,
          CHUNK_SIZE,
          completed,
          consecutiveFailures,
        );
        completed = result.completed;
        consecutiveFailures = result.consecutiveFailures;

        if (result.shouldStop) {
          console.error(
            `Stopping generation due to ${MAX_CONSECUTIVE_FAILURES} consecutive failures`,
          );
          setBatchState((prev) => ({ ...prev, isGenerating: false }));
          return;
        }

        if (i + CHUNK_SIZE < rows.length) {
          await new Promise((resolve) => setTimeout(resolve, BATCH_DELAY));
        }
      }

      // Always set isGenerating to false when loop completes
      setBatchState((prev) => {
        console.log("Batch generation completed:", {
          completed,
          total: rows.length,
        });
        return { ...prev, isGenerating: false };
      });

      revalidatePath("/dashboard");
    } catch (error) {
      console.error("Batch generation error:", error);
      setBatchState((prev) => ({ ...prev, isGenerating: false }));
    }
  }, [state.data, resetToDefaults, processChunk]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (batchState.isGenerating) {
        e.preventDefault();
        e.returnValue =
          "Certificate generation in progress. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [batchState.isGenerating]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      cleanupAllUrls();
    };
  }, [cleanupAllUrls]);

  const handleClose = useCallback(
    (open: boolean) => {
      if (!batchState.isGenerating) {
        if (!open) cleanupAllUrls();
        setBatchState((prev) => ({ ...prev, isOpen: open }));
      }
    },
    [batchState.isGenerating, cleanupAllUrls],
  );

  return { batchState, startBatchGeneration, handleClose };
};
