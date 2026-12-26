'use client';

import { CheckIcon, MinusIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps
  extends Omit<
    React.ComponentProps<'button'>,
    'value' | 'defaultChecked' | 'onChange'
  > {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  required?: boolean;
  name?: string;
  value?: string;
}

function Checkbox({
  className,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  required = false,
  name,
  value = 'on',
  onClick,
  ...props
}: CheckboxProps) {
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState<CheckedState>(defaultChecked);

  const currentState = isControlled ? checked : uncontrolledChecked;
  const isIndeterminate = currentState === 'indeterminate';
  const isChecked = currentState === true;
  const dataState = isIndeterminate
    ? 'indeterminate'
    : isChecked
      ? 'checked'
      : 'unchecked';

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;

    const nextState: boolean = isIndeterminate ? true : !isChecked;
    if (!isControlled) {
      setUncontrolledChecked(nextState);
    }
    onCheckedChange?.(nextState);
  };

  return (
    <>
      <button
        type="button"
        role="checkbox"
        aria-checked={isIndeterminate ? 'mixed' : isChecked}
        aria-required={required || undefined}
        data-slot="checkbox"
        data-state={dataState}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          'peer inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background/60 text-primary-foreground shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/25 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',
          className
        )}
        {...props}
      >
        {isIndeterminate ? (
          <MinusIcon className="size-3.5 stroke-[2.5]" />
        ) : isChecked ? (
          <CheckIcon className="size-3.5 stroke-[2.5]" />
        ) : null}
      </button>
      {name ? (
        <input
          type="checkbox"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          value={value}
          checked={isChecked}
          required={required}
          disabled={disabled}
          onChange={() => {}}
          className="pointer-events-none sr-only"
        />
      ) : null}
    </>
  );
}

export { Checkbox };
