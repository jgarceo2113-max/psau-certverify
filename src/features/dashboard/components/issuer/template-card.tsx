import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatToRelativeTimestamp } from '@/lib/utils';
import {
  ClockIcon,
  EditIcon,
  EyeIcon,
  MoreHorizontalIcon,
  PlayIcon,
  Trash2Icon,
  User2Icon,
} from 'lucide-react';
import { memo, useCallback } from 'react';
import { TemplateActions, TemplateData } from '../../types';
import { Tags as TemplateTags } from '../shared';

const TemplateImage = memo<{ src: string; alt: string }>(({ src, alt }) => (
  <img
    draggable={false}
    className='bg-secondary aspect-[4/3] h-auto w-full object-cover object-top text-sm'
    src={src}
    alt={alt}
    loading='lazy'
  />
));
TemplateImage.displayName = 'Template Image';

const TemplateTitle = memo<{ title: string }>(({ title }) => (
  <Tooltip>
    <TooltipTrigger className='w-fit text-left'>
      <p className='line-clamp-1 leading-none font-semibold'>{title}</p>
    </TooltipTrigger>
    <TooltipContent>{title}</TooltipContent>
  </Tooltip>
));
TemplateTitle.displayName = 'Title';

const TemplateMetadata = memo<{ author: string; createdAt: string }>(
  ({ author, createdAt }) => (
    <div className='text-muted-foreground flex items-center gap-3 text-xs'>
      <div className='flex min-w-0 items-center gap-1'>
        <User2Icon className='size-3 flex-none' />
        <span className='truncate'>{author}</span>
      </div>
      <div className='flex flex-shrink-0 items-center gap-1'>
        <ClockIcon className='size-3 flex-none' />
        <span>{formatToRelativeTimestamp(createdAt)}</span>
      </div>
    </div>
  ),
);
TemplateMetadata.displayName = 'TemplateMeta';

const TemplateDropdownMenu = memo<{
  onUseTemplate: () => void;
  onEditTemplate: () => void;
  onViewProperties: () => void;
  onDeleteTemplate: () => void;
}>(({ onUseTemplate, onEditTemplate, onViewProperties, onDeleteTemplate }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant='ghost' size='sm' className='!size-8'>
        <MoreHorizontalIcon className='size-4' />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end'>
      <DropdownMenuItem onClick={onUseTemplate}>
        <PlayIcon />
        Use Template
      </DropdownMenuItem>
      <DropdownMenuItem onClick={onEditTemplate}>
        <EditIcon />
        Edit Template
      </DropdownMenuItem>
      <DropdownMenuItem onClick={onViewProperties}>
        <EyeIcon />
        View Properties
      </DropdownMenuItem>
      <DropdownMenuItem variant='destructive' onClick={onDeleteTemplate}>
        <Trash2Icon />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
));
TemplateDropdownMenu.displayName = 'TemplateDropdownMenu';

const TemplateQuickActions = memo<{
  onUseTemplate: () => void;
  onEditTemplate: () => void;
}>(({ onUseTemplate, onEditTemplate }) => (
  <div className='flex items-center gap-3'>
    <Button className='flex-1' onClick={onUseTemplate}>
      Use Template
    </Button>
    <Button variant='outline' onClick={onEditTemplate}>
      Edit
    </Button>
  </div>
));
TemplateQuickActions.displayName = 'TemplateQuickActions';

// Main component
const TemplateCard = memo<TemplateActions & { template: TemplateData }>(
  ({
    onUseTemplate,
    onEditTemplate,
    onViewProperties,
    onDeleteTemplate,
    template,
  }) => {
    const { id, meta, name, preview } = template;
    const { tags, date_created, author } = meta;

    const handleUseTemplate = useCallback(() => {
      onUseTemplate?.(id);
    }, [id, onUseTemplate]);

    const handleEditTemplate = useCallback(() => {
      onEditTemplate?.(id);
    }, [id, onEditTemplate]);

    const handleViewProperties = useCallback(() => {
      onViewProperties?.(id);
    }, [id, onViewProperties]);

    const handleDeleteTemplate = useCallback(() => {
      onDeleteTemplate?.(id);
    }, [id, onDeleteTemplate]);

    return (
      <div className='w-full'>
        <div className='bg-card text-card-foreground flex flex-col gap-3 overflow-hidden rounded-xl border shadow-sm'>
          <TemplateImage src={preview} alt={`${name} preview`} />

          <div className='space-y-4 p-4'>
            <div className='flex items-start gap-3'>
              <div className='min-w-0 flex-1'>
                <TemplateTitle title={name} />
                <TemplateMetadata author={author} createdAt={date_created} />
              </div>

              <TemplateDropdownMenu
                onUseTemplate={handleUseTemplate}
                onEditTemplate={handleEditTemplate}
                onViewProperties={handleViewProperties}
                onDeleteTemplate={handleDeleteTemplate}
              />
            </div>

            <TemplateTags tags={tags} />

            <TemplateQuickActions
              onUseTemplate={handleUseTemplate}
              onEditTemplate={handleEditTemplate}
            />
          </div>
        </div>
      </div>
    );
  },
);
TemplateCard.displayName = 'TemplateCard';

export { TemplateCard };
