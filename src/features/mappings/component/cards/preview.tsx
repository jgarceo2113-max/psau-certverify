'use client';

import { Badge } from '@/components/ui/badge';
import { useMemo } from 'react';
import { useData } from '../../contexts';
import { CardWrapper } from '../layout/card-wrapper';

const Preview = () => {
  const { state, placeholders } = useData();

  const activeRow = useMemo(
    () => state.data.find((row) => row.id === state.activeRowId),
    [state.data, state.activeRowId],
  );

  const getPreviewValue = (placeholderKey: string): string => {
    const mapping = state.placeholderMappings.find(
      (m) => m.placeholderKey === placeholderKey,
    );
    if (!mapping || !activeRow) return '';

    if (state.mode === 'manual') {
      // In manual mode, use the direct field value
      return activeRow[placeholderKey] || '';
    } else {
      // In file mode, concatenate mapped columns
      const values = mapping.columns
        .map((column) => activeRow[column] || '')
        .filter((value) => String(value).trim() !== '');

      return values.join(mapping.separator || ' ');
    }
  };

  if (!activeRow)
    return (
      <CardWrapper group='livePreview'>
        <></>
      </CardWrapper>
    );

  return (
    <CardWrapper group='livePreview'>
      {placeholders.map((placeholder) => {
        const value = getPreviewValue(placeholder.key);
        const mapping = state.placeholderMappings.find(
          (m) => m.placeholderKey === placeholder.key,
        );
        const hasMapping =
          state.mode === 'file' ? (mapping?.columns.length || 0) > 0 : true;

        return (
          <div key={placeholder.key} className='space-y-2'>
            <div className='flex items-center justify-between'>
              <label className='text-sm font-medium text-muted-foreground'>
                {placeholder.label}
              </label>
              {state.mode === 'file' &&
                mapping &&
                mapping.columns.length > 0 && (
                  <div className='flex gap-1'>
                    {mapping.columns.map((column, index) => (
                      <Badge
                        key={`${column}-${index}`}
                        variant='outline'
                        className='text-xs'
                      >
                        {column}
                      </Badge>
                    ))}
                  </div>
                )}
            </div>
            <div
              className={`p-3 rounded-md border min-h-[40px] flex items-center ${
                hasMapping && value
                  ? 'bg-background border-border'
                  : 'bg-muted/50 border-muted-foreground/20'
              }`}
            >
              {hasMapping && value ? (
                <span className='text-sm'>{value}</span>
              ) : (
                <span className='text-sm text-muted-foreground italic'>
                  {state.mode === 'file'
                    ? hasMapping
                      ? 'No data'
                      : 'No columns mapped'
                    : 'No data entered'}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </CardWrapper>
  );
};

export { Preview };
