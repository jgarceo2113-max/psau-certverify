'use client';

import { LoadingButton } from '@/components/shared/loading-button';
import { ImageZoom } from '@/components/ui/shadcn-io/image-zoom';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useData } from '../../contexts';
import { CardWrapper } from '../layout/card-wrapper';

const Preview = () => {
  const { state, generatePreview } = useData();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoized cleanup function
  const cleanupUrl = useCallback((url: string) => {
    try {
      URL.revokeObjectURL(url);
    } catch (err) {
      console.warn('Failed to revoke URL:', err);
    }
  }, []);

  const handleGeneratePreview = useCallback(async () => {
    if (!state.activeRowId || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      // Clean up previous URL
      if (previewUrl) {
        cleanupUrl(previewUrl);
        setPreviewUrl(null);
      }

      const url = await generatePreview(state.activeRowId);
      setPreviewUrl(url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate preview';
      setError(message);
      console.error('Preview generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [
    state.activeRowId,
    generatePreview,
    previewUrl,
    cleanupUrl,
    isGenerating,
  ]);

  // Auto-generate when conditions are met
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

  // Clear preview when active row changes
  useEffect(() => {
    if (previewUrl) {
      cleanupUrl(previewUrl);
      setPreviewUrl(null);
      setError(null);
    }
  }, [state.activeRowId, cleanupUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        cleanupUrl(previewUrl);
      }
    };
  }, [previewUrl, cleanupUrl]);

  return (
    <CardWrapper group='livePreview' className='space-y-2'>
      {previewUrl ? (
        <ImageZoom>
          <div className='aspect-video overflow-hidden rounded-sm border bg-secondary'>
            <Image
              width={200}
              height={150}
              className='h-full w-full object-contain shadow'
              src={previewUrl}
              alt='Template preview'
              draggable={false}
            />
          </div>
        </ImageZoom>
      ) : (
        <div className='aspect-video overflow-hidden rounded-sm border bg-secondary' />
      )}

      <LoadingButton
        onClick={handleGeneratePreview}
        disabled={!state.activeRowId}
        className='w-full'
        variant={error ? 'destructive' : 'default'}
        showLoader
        loading={isGenerating || state.loading}
        loadingLabel='Generating'
        label={error ? 'Retry Generate' : 'Generate Preview'}
      />
    </CardWrapper>
  );
};

export { Preview };
