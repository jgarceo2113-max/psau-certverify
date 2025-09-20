'use client';

import { Dropzone } from '@/components/shared/dropzone';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileSpreadsheet, PenLineIcon } from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { InputMode, useData } from '../../contexts';
import { useAppActions } from '../../hooks';
import { parseFile } from '../../utils';
import { CardWrapper } from '../layout/card-wrapper';

const DataInput = () => {
  const { state } = useData();
  const { setMode, setData, clearData } = useAppActions();

  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [pendingMode, setPendingMode] = useState<InputMode | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleTabChange = useCallback(
    (newMode: InputMode) => {
      if (newMode === state.mode) return;
      if (state.data.length > 0) {
        setPendingMode(newMode);
        setShowWarningDialog(true);
        return;
      }
      setMode(newMode);
    },
    [state.mode, state.data, setMode],
  );

  const handleConfirmSwitch = useCallback(() => {
    if (pendingMode) {
      clearData();
      setMode(pendingMode);
      setPendingMode(null);
    }
    setShowWarningDialog(false);
  }, [pendingMode, clearData, setMode]);

  const handleCancelSwitch = useCallback(() => {
    setPendingMode(null);
    setShowWarningDialog(false);
  }, []);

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
          err instanceof Error ? err.message : 'Failed to parse file',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [setData],
  );

  return (
    <>
      <CardWrapper group='dataInput'>
        <Tabs
          value={state.mode}
          onValueChange={(value) => handleTabChange(value as InputMode)}
        >
          <TabsList className='w-full lg:h-12 mb-5'>
            <TabsTrigger value='manual' disabled={isLoading}>
              <PenLineIcon />
              Manual Input
            </TabsTrigger>
            <TabsTrigger value='file' disabled={isLoading}>
              <FileSpreadsheet />
              File Upload
            </TabsTrigger>
          </TabsList>
          <TabsContent value='manual'>
            <p>Manual</p>
          </TabsContent>
          <TabsContent value='file'>
            <Dropzone
              accept={
                {
                  'text/csv': ['.csv'],
                  'application/vnd.ms-excel': ['.xls'],
                  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                    ['.xlsx'],
                } as const
              }
              className='py-15 mb-1'
              maxSize={10 * 1024 ** 2}
              maxFiles={1}
              processing={isLoading}
              onFilesRemove={clearData}
              onFilesUpload={handleFileDrop}
            />
            <p className='text-xs text-muted-foreground'>
              The first row of your uploaded file will be automatically used as
              column headers for mapping. Data in this row will not be included
              in the import.
            </p>
          </TabsContent>
        </Tabs>
      </CardWrapper>

      <AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Switch Input Mode?</AlertDialogTitle>
            <AlertDialogDescription>
              You have existing data in{' '}
              {state.mode === 'file' ? 'file upload' : 'manual input'} mode.
              Switching to{' '}
              {pendingMode === 'file' ? 'file upload' : 'manual input'} mode
              will clear all current data. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelSwitch}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                className='bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60'
                onClick={handleConfirmSwitch}
              >
                Clear Data & Switch
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export { DataInput };
