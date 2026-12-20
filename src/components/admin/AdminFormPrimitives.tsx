'use client';

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
} from 'lucide-react';
import React, { useId } from 'react';
import { cn } from '@/lib/utils';
import type { PublicationStatus } from '@/types/portfolio';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Button } from './ui/button';
import { DatePickerField } from './ui/calendar';
import { Checkbox } from './ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from './ui/field';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Textarea } from './ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

export { DatePickerField };

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (id: string, hasError: boolean) => React.ReactNode;
}

/** shadcn Field + FieldLabel + FieldDescription + FieldError wired to a generated id. */
export function FieldShell({
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldShellProps) {
  const id = useId();
  const hasError = Boolean(error);

  return (
    <Field
      data-invalid={hasError ? 'true' : undefined}
      className={cn('min-w-0', className)}
    >
      <FieldLabel htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </FieldLabel>
      {children(id, hasError)}
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}

type TextFieldProps = Omit<React.ComponentProps<'input'>, 'onChange'> & {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  onValueChange: (value: string) => void;
};

export function TextField({
  label,
  hint,
  error,
  required,
  containerClassName,
  onValueChange,
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      {(id, hasError) => (
        <Input
          id={id}
          required={required}
          aria-invalid={hasError ? true : undefined}
          {...inputProps}
          onChange={(e) => onValueChange(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

type TextAreaFieldProps = Omit<React.ComponentProps<'textarea'>, 'onChange'> & {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  onValueChange: (value: string) => void;
};

export function TextAreaField({
  label,
  hint,
  error,
  required,
  containerClassName,
  onValueChange,
  ...textareaProps
}: TextAreaFieldProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      {(id, hasError) => (
        <Textarea
          id={id}
          required={required}
          aria-invalid={hasError ? true : undefined}
          {...textareaProps}
          onChange={(e) => onValueChange(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onValueChange: (value: T) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  containerClassName?: string;
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onValueChange,
  placeholder,
  hint,
  error,
  disabled = false,
  required = false,
  containerClassName,
}: SelectFieldProps<T>) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      {(id, hasError) => (
        <Select
          value={value}
          disabled={disabled}
          onValueChange={(v) => onValueChange(v as T)}
        >
          <SelectTrigger
            id={id}
            aria-invalid={hasError ? true : undefined}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FieldShell>
  );
}

interface CheckboxFieldProps {
  label: string;
  description?: string;
  error?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  containerClassName?: string;
}

/** Accessible shadcn Checkbox inside a horizontal Field container. */
export function CheckboxField({
  label,
  description,
  error,
  checked,
  onCheckedChange,
  disabled = false,
  containerClassName,
}: CheckboxFieldProps) {
  const id = useId();
  const hasError = Boolean(error);

  return (
    <Field
      orientation="horizontal"
      data-disabled={disabled ? 'true' : undefined}
      data-invalid={hasError ? 'true' : undefined}
      className={cn(
        'min-w-0 rounded-xl border border-border bg-background/40 px-3.5 py-2.5',
        containerClassName
      )}
    >
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        aria-invalid={hasError ? true : undefined}
        onCheckedChange={(state) => onCheckedChange(state === true)}
      />
      <FieldContent>
        <FieldLabel htmlFor={id} className="cursor-pointer">
          {label}
        </FieldLabel>
        {description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
        {error ? <FieldError>{error}</FieldError> : null}
      </FieldContent>
    </Field>
  );
}

export const PUBLICATION_STATUS_OPTIONS: Array<{
  value: PublicationStatus;
  label: string;
}> = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

/** Responsive 1 -> 2 -> 3 column form grid. */
export function FormGrid({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3',
        className
      )}
      {...props}
    />
  );
}

export function ItemList({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul className={cn('flex min-w-0 flex-col gap-2.5', className)} {...props} />
  );
}

interface ItemRowProps {
  title: React.ReactNode;
  meta?: React.ReactNode;
  badges?: React.ReactNode;
  media?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  highlighted?: boolean;
}

export function ItemRow({
  title,
  meta,
  badges,
  media,
  actions,
  children,
  highlighted,
}: ItemRowProps) {
  return (
    <li
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-background/40 p-3 transition-colors hover:border-primary/30 sm:p-4 lg:flex-row lg:items-center lg:justify-between',
        highlighted && 'border-primary/40 bg-primary/5'
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="max-w-full min-w-0 break-words font-medium text-foreground [overflow-wrap:anywhere]">
              {title}
            </span>
            {badges}
          </div>
          {meta ? (
            <div className="mt-0.5 max-w-full min-w-0 break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">
              {meta}
            </div>
          ) : null}
          {children}
        </div>
      </div>
      {actions ? (
        <div className="flex max-w-full flex-wrap items-center gap-1.5 lg:max-w-[55%] lg:justify-end">
          {actions}
        </div>
      ) : null}
    </li>
  );
}

interface ReorderActionButtonsProps {
  itemLabel: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  disabled?: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export function ReorderActionButtons({
  itemLabel,
  canMoveUp,
  canMoveDown,
  disabled = false,
  onMoveUp,
  onMoveDown,
}: ReorderActionButtonsProps) {
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Move ${itemLabel} up`}
            disabled={disabled || !canMoveUp}
            onClick={onMoveUp}
          >
            <ArrowUp />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Move {itemLabel} up</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Move ${itemLabel} down`}
            disabled={disabled || !canMoveDown}
            onClick={onMoveDown}
          >
            <ArrowDown />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Move {itemLabel} down</TooltipContent>
      </Tooltip>
    </>
  );
}

interface EditActionButtonProps {
  itemLabel: string;
  disabled?: boolean;
  onClick: () => void;
}

export function EditActionButton({
  itemLabel,
  disabled = false,
  onClick,
}: EditActionButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={`Edit ${itemLabel}`}
      disabled={disabled}
      onClick={onClick}
    >
      <Pencil />
      Edit
    </Button>
  );
}

interface VisibilityToggleButtonProps {
  itemLabel: string;
  visible: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function VisibilityToggleButton({
  itemLabel,
  visible,
  disabled = false,
  onToggle,
}: VisibilityToggleButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={visible ? `Hide ${itemLabel}` : `Show ${itemLabel}`}
          disabled={disabled}
          onClick={onToggle}
        >
          {visible ? <EyeOff /> : <Eye />}
          {visible ? 'Hide' : 'Show'}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {visible ? `Hide ${itemLabel} from portfolio` : `Show ${itemLabel} on portfolio`}
      </TooltipContent>
    </Tooltip>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

interface ConfirmDeleteButtonProps {
  itemLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  description?: string;
  buttonLabel?: string;
}

/** shadcn AlertDialog-backed destructive action with an explicit confirmation step. */
export function ConfirmDeleteButton({
  itemLabel,
  onConfirm,
  disabled,
  description,
  buttonLabel = 'Delete',
}: ConfirmDeleteButtonProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" disabled={disabled}>
          <Trash2 />
          {buttonLabel}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &ldquo;{itemLabel}&rdquo;?</AlertDialogTitle>
          <AlertDialogDescription>
            {description ??
              'This permanently removes the item and revalidates the public portfolio. This action cannot be undone.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
