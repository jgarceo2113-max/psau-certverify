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
import { ID } from "appwrite";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { useData } from "../../contexts";

export interface ProgresssDialogRef {
  startUpload: () => void;
}
const ProgressDialog = forwardRef<ProgresssDialogRef>((_, ref) => {
  const { state, generatePreview } = useData();

  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [failedRows, setFailedRows] = useState<string[]>([]);

  const handleClose = useCallback(
    (open: boolean) => {
      if (!isUploading) setIsOpen(open);
    },
    [isUploading],
  );

  const resetFlagsToDefault = () => {
    setIsOpen(true);
    setIsUploading(true);
    setProgress(0);
    setCompleted(0);
    setFailedRows([]);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isUploading) {
        e.preventDefault();
        e.returnValue =
          "Certificate generation in progress. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isUploading]);

  useImperativeHandle(ref, () => ({
    startUpload: async () => {
      resetFlagsToDefault();

      const rows = state.data;
      const chunkSize = 50;
      let localCompleted = 0;

      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);

        // Await all in the chunk
        await Promise.all(
          chunk.map(async (row) => {
            const Id = ID.unique();
            const { url } = await generatePreview(row.id, Id);

            try {
              // Increment local counter
              localCompleted++;
              setCompleted(localCompleted);
              setProgress(Math.round((localCompleted / rows.length) * 100));
            } catch (err: unknown) {
              console.error("Upload failed for row:", row.id, err);
              setFailedRows((prev) => [...prev, row.id]);
            } finally {
              URL.revokeObjectURL(url);
            }
          }),
        );
      }

      setIsUploading(false);
    },
  }));

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Generating Certificates</AlertDialogTitle>
          <AlertDialogDescription>
            {isUploading
              ? `Generating ${completed} of ${state.data.length} certificates (${progress}%)`
              : failedRows.length
                ? `Failed rows: ${failedRows.join(", ")}`
                : "Batch generation complete."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {isUploading && <Progress value={progress} className="my-4" />}

        <AlertDialogFooter>
          <AlertDialogAction disabled={isUploading}>Close</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
});

export { ProgressDialog };
