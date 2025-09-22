"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Dropzone } from "@/components/shared/dropzone";
import { useAppActions } from "../../hooks";
import { parseFile } from "../../utils";

const FileUpload = () => {
  const { setData, clearData } = useAppActions();

  const [isLoading, setIsLoading] = useState(false);

  const handleFileDrop = useCallback(
    async (file: File[]) => {
      const selectedFile = file[0];
      if (!selectedFile) return;
      setIsLoading(true);

      try {
        const parsedData = await parseFile(selectedFile);
        setData(parsedData);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to parse file",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [setData],
  );

  return (
    <>
      <Dropzone
        accept={
          {
            "text/csv": [".csv"],
            "application/vnd.ms-excel": [".xls"],
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
              [".xlsx"],
          } as const
        }
        className="py-15 mb-1"
        maxSize={10 * 1024 ** 2}
        maxFiles={1}
        processing={isLoading}
        onFilesRemove={clearData}
        onFilesUpload={handleFileDrop}
      />
      <p className="text-xs text-muted-foreground">
        The first row of your uploaded file will be automatically used as column
        headers for mapping. Data in this row will not be included in the
        import.
      </p>
    </>
  );
};

export { FileUpload };
