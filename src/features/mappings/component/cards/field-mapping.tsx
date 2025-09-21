'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { GripVerticalIcon, XIcon } from 'lucide-react';
import { memo, useCallback, useId, useMemo, useRef } from 'react';
import { useData } from '../../contexts';
import { useAppActions } from '../../hooks';
import { getPreviewValue } from '../../utils/misc';
import { CardWrapper } from '../layout/card-wrapper';

// Memoized separator input to prevent unnecessary rerenders
const SeparatorInput = memo<{ value: string; onChange: (s: string) => void }>(
  ({ value, onChange }) => {
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);

    const handleTrigger = useCallback(() => {
      if (inputRef.current) {
        onChange(inputRef.current.value);
      }
    }, [onChange]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
          handleTrigger();
        }
      },
      [handleTrigger],
    );

    return (
      <div className='flex items-center gap-x-2'>
        <Label htmlFor={id} className='text-xs'>
          Separator:
        </Label>
        <Input
          ref={inputRef}
          type='text'
          id={id}
          defaultValue={value}
          onBlur={handleTrigger}
          onKeyDown={handleKeyDown}
          className='h-(--text-xl) !text-xs rounded-sm px-1 max-w-[80px]'
          maxLength={3}
        />
      </div>
    );
  },
);

// Memoized draggable column to prevent rerenders on unrelated changes
const DraggableColumn = memo<{ column: string }>(({ column }) => {
  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', column);
      e.dataTransfer.effectAllowed = 'copy';
    },
    [column],
  );

  return (
    <Badge
      className='cursor-grab active:cursor-grabbing rounded-sm'
      draggable
      onDragStart={handleDragStart}
    >
      <GripVerticalIcon className='size-3' />
      {column}
    </Badge>
  );
});

// Memoized drop zone with stable callbacks
const PlaceholderDropZone = memo<{
  placeholderKey: string;
  label: string;
  mappedColumns: string[];
  separator: string;
  mapping: any;
  data: any[];
  mode: any;
}>(
  ({
    placeholderKey,
    label,
    mappedColumns,
    separator,
    mapping,
    data,
    mode,
  }) => {
    const { updatePlaceholderMapping } = useAppActions();

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();
        const column = e.dataTransfer.getData('text/plain');
        if (
          !column ||
          !mapping ||
          mapping.columns.length >= 3 ||
          mapping.columns.includes(column)
        )
          return;

        updatePlaceholderMapping({
          ...mapping,
          columns: [...mapping.columns, column],
        });
      },
      [mapping, updatePlaceholderMapping],
    );

    const handleRemove = useCallback(
      (column: string) => {
        if (!mapping) return;
        updatePlaceholderMapping({
          ...mapping,
          columns: mapping.columns.filter((c: string) => c !== column),
        });
      },
      [mapping, updatePlaceholderMapping],
    );

    const handleSeparatorChange = useCallback(
      (newSeparator: string) => {
        if (!mapping) return;
        updatePlaceholderMapping({
          ...mapping,
          separator: newSeparator,
        });
      },
      [mapping, updatePlaceholderMapping],
    );

    const previewValue = useMemo(
      () => getPreviewValue(mode, placeholderKey, [mapping], data[0]),
      [mode, placeholderKey, mapping, data],
    );

    return (
      <div className='flex flex-col space-y-1'>
        <p className='text-sm leading-none font-semibold'>{label}</p>
        <div
          className={cn(
            'flex-1 rounded-md border-2 border-dashed items-center min-h-16 transition-colors p-3 space-y-2',
            mappedColumns.length > 0 && 'border-border bg-muted/50',
          )}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
          }}
          onDrop={handleDrop}
        >
          {mappedColumns.length === 0 ? (
            <p className='text-xs text-muted-foreground'>
              Drop columns here (up to 3)
            </p>
          ) : (
            <div className='flex flex-wrap gap-2'>
              {mappedColumns.map((column, index) => (
                <Badge key={`${column}-${index}`} className='!pr-1 rounded-sm'>
                  {column}
                  <button
                    type='button'
                    className='hover:text-destructive'
                    onClick={() => handleRemove(column)}
                  >
                    <XIcon className='size-3' />
                  </button>
                </Badge>
              ))}
            </div>
          )}
          {mappedColumns.length > 1 && (
            <SeparatorInput
              value={separator}
              onChange={handleSeparatorChange}
            />
          )}
        </div>
        <p className='text-xs text-muted-foreground'>Preview: {previewValue}</p>
      </div>
    );
  },
);

const ColumnPicker = ({ columns }: { columns: string[] }) => (
  <div>
    <p className='text-sm leading-none font-medium'>Available column</p>
    <div className='rounded-md border p-3 gap-2 flex flex-wrap'>
      {columns.map((column, index) => (
        <DraggableColumn key={`${column}-${index}`} column={column} />
      ))}
    </div>
  </div>
);

// Main component with selective state subscription
export const FieldMapping = memo(() => {
  const { state, placeholders } = useData();
  const { resetMappings } = useAppActions();

  const availableColumns = useMemo(
    () =>
      state.data.length > 0
        ? Object.keys(state.data[0]).filter((key) => key !== 'id')
        : [],
    [state.data],
  );

  const mappingLookup = useMemo(
    () =>
      state.placeholderMappings.reduce(
        (acc, mapping) => {
          acc[mapping.placeholderKey] = mapping;
          return acc;
        },
        {} as Record<string, any>,
      ),
    [state.placeholderMappings],
  );

  if (state.mode === 'manual') return null;

  if (availableColumns.length === 0) {
    return (
      <CardWrapper group='fieldMapping'>
        <div className='rounded-md border'>
          <div className='p-10 block'>
            <p className='text-sm text-muted-foreground text-center'>
              No column available for mapping. To get started, please upload a
              file or add your first row.
            </p>
          </div>
        </div>
      </CardWrapper>
    );
  }

  return (
    <CardWrapper group='fieldMapping' className='space-y-4'>
      <ColumnPicker columns={availableColumns} />

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {placeholders.map((placeholder) => {
          if (!placeholder.mappable) return;

          const mapping = mappingLookup[placeholder.key];
          return (
            <PlaceholderDropZone
              key={placeholder.key}
              placeholderKey={placeholder.key}
              label={placeholder.label}
              mappedColumns={mapping?.columns || []}
              separator={mapping?.separator}
              mapping={mapping}
              data={state.data}
              mode={state.mode}
            />
          );
        })}
      </div>

      <Button size='sm' className='w-full mt-4' onClick={resetMappings}>
        Reset Mappings
      </Button>
    </CardWrapper>
  );
});

FieldMapping.displayName = 'FieldMapping';
