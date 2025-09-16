import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { memo } from 'react';
import {
  Control,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form';

interface FormInputProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  className?: string;
  children: (
    field: ControllerRenderProps<T, FieldPath<T>>,
  ) => React.ReactElement;
}

const FormInputComponent = <T extends FieldValues>(
  props: FormInputProps<T>,
) => {
  const { control, name, label, description, className, children } = props;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className='-space-y-1'>
          <div className={className}>
            <div className='flex-1'>
              <FormLabel>{label}</FormLabel>
              {description && (
                <FormDescription className='leading-snug'>
                  {description}
                </FormDescription>
              )}
              <FormMessage className='text-xs' />
            </div>
            <FormControl>{children(field)}</FormControl>
          </div>
        </FormItem>
      )}
    />
  );
};

const FormFieldComponent = memo(
  FormInputComponent,
) as typeof FormInputComponent;

export { FormFieldComponent as FormField };
