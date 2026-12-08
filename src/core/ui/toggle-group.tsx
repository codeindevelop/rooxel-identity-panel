import * as React from 'react';
import { cn } from '@/core/utils/cn';
import { Toggle } from './toggle';

const toggleGroupVariants = (
  variant: 'default' | 'outline' = 'default',
  _size: 'default' | 'sm' | 'lg' = 'default',
  _spacing: number = 2,
) => {
  return cn(
    'inline-flex items-center gap-[calc(var(--spacing)*1rem)] rounded-md',
    {
      default: 'bg-background p-',
      outline: 'border border-input',
    }[variant],
  );
};

export interface ToggleGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  spacing?: number;
  type?: 'default' | 'multiple';
  value?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  disabled?: boolean;
  multiple?: boolean;
}

const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      spacing = 2,
      type = 'default',
      value,
      onValueChange,
      disabled,
      multiple,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        data-slot="toggle-group"
        data-variant={variant}
        data-size={size}
        data-spacing={spacing}
        className={cn(
          'inline-flex items-center',
          toggleGroupVariants(variant, size, spacing),
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

ToggleGroup.displayName = 'ToggleGroup';

export interface ToggleGroupItemProps extends React.ComponentProps<typeof Toggle> {
  value: string;
  disabled?: boolean;
}

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      value,
      disabled,
      pressed,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Toggle
        ref={ref}
        variant={variant}
        size={size}
        pressed={pressed}
        disabled={disabled}
        className={cn(
          'flex-1',
          pressed && 'bg-accent text-accent-foreground',
          disabled && 'cursor-not-allowed opacity-50',
          className
        )}
        {...props}
      >
        {children}
      </Toggle>
    );
  },
);

ToggleGroupItem.displayName = 'ToggleGroupItem';

export { ToggleGroup, ToggleGroupItem, toggleGroupVariants };