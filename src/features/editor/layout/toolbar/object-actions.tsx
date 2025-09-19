import { CopyIcon, Trash2Icon } from 'lucide-react';
import { ToolButton } from '../../components';
import { useCanvasStore } from '../../stores/canvas-store';
import { onDeleteObject, onDuplicateObject } from '../../utils';

const ObjectActions = () => {
  const hasActiveObject = useCanvasStore((s) => !!s.objects);

  return (
    <>
      <ToolButton
        title='Duplicate'
        size='icon'
        className='size-8'
        disabled={!hasActiveObject}
        onClick={() => onDuplicateObject()}
      >
        <CopyIcon className='size-4' />
      </ToolButton>
      <ToolButton
        title='Delete'
        variant='destructive'
        size='icon'
        className='size-8'
        disabled={!hasActiveObject}
        onClick={onDeleteObject}
      >
        <Trash2Icon className='size-4' />
      </ToolButton>
    </>
  );
};

export { ObjectActions };
