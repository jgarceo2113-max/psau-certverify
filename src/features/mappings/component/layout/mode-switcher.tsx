'use client';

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
import { PenLineIcon, UploadIcon } from 'lucide-react';
import { useState } from 'react';
import { type InputMode, useData } from '../../contexts';
import { useAppActions } from '../../hooks/use-app-actions';

interface ModeSwitcherProps {
  children: React.ReactNode;
}

export function ModeSwitcher({ children }: ModeSwitcherProps) {
  const { state } = useData();
  const { setMode, clearData } = useAppActions();
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [pendingMode, setPendingMode] = useState<InputMode | null>(null);

  const handleTabChange = (newMode: InputMode) => {
    // If switching modes and there's existing data, show warning
    if (newMode !== state.mode && state.data.length > 0) {
      setPendingMode(newMode);
      setShowWarningDialog(true);
    } else {
      setMode(newMode);
    }
  };

  const handleConfirmSwitch = () => {
    if (pendingMode) {
      clearData();
      setMode(pendingMode);
      setPendingMode(null);
    }
    setShowWarningDialog(false);
  };

  const handleCancelSwitch = () => {
    setPendingMode(null);
    setShowWarningDialog(false);
  };

  return (
    <>
      <Tabs
        value={state.mode}
        onValueChange={handleTabChange as (value: string) => void}
      >
        <TabsList className='w-full h-10'>
          <TabsTrigger value='file' className='flex items-center gap-2'>
            <UploadIcon className='size-4' />
            File Upload
          </TabsTrigger>
          <TabsTrigger value='manual' className='flex items-center gap-2'>
            <PenLineIcon className='size-4' />
            Manual Input
          </TabsTrigger>
        </TabsList>

        <TabsContent value='file' className='mt-6'>
          {children}
        </TabsContent>

        <TabsContent value='manual' className='mt-6'>
          {children}
        </TabsContent>
      </Tabs>

      <AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Switch Input Mode?</AlertDialogTitle>
            <AlertDialogDescription>
              You have existing data in{' '}
              {state.mode === 'file' ? 'file upload' : 'manual input'} mode.
              Switching to{' '}
              {pendingMode === 'file' ? 'file upload' : 'manual input'} mode
              will clear all current data.
              <br />
              <br />
              Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelSwitch}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant='destructive' onClick={handleConfirmSwitch}>
                Clear Data & Switch
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
