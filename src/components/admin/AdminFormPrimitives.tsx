'use client';

import { Trash2 } from 'lucide-react';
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
import { Input, Textarea } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface FieldShellProps {
  label: string;
  hint?: string;
  className?: string;
  children: (id: string) => React.ReactNode;
}

/** Label + control + optional hint, wired together with a stable generated id. */
export function FieldShell({ label, hint, className, children }: FieldShellProps) {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

type TextFieldProps = Omit<React.ComponentProps<'input'>, 'onChange'> & {
  label: string;
  hint?: string;
  containerClassName?: string;
  onValueChange: (value: string) => void;
};

export function TextField({
  label,
  hint,
  containerClassName,
  onValueChange,
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} className={containerClassName}>
      {(id) => (
        <Input
          id={id}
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
  containerClassName?: string;
  onValueChange: (value: string) => void;
};

export function TextAreaField({
  label,
  hint,
  containerClassName,
  onValueChange,
  ...textareaProps
}: TextAreaFieldProps) {
  return (
    <FieldShell label={label} hint={hint} className={containerClassName}>
      {(id) => (
        <Textarea
          id={id}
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
  containerClassName?: string;
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onValueChange,
  containerClassName,
}: SelectFieldProps<T>) {
  return (
    <FieldShell label={label} className={containerClassName}>
      {(id) => (
        <Select value={value} onValueChange={(v) => onValueChange(v as T)}>
          <SelectTrigger id={id}>
            <SelectValue />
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

export const PUBLICATION_STATUS_OPTIONS: Array<{
  value: PublicationStatus;
  label: string;
}> = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

/** Responsive 1 → 2 → 3 column form grid. */
export function FormGrid({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3', className)}
      {...props}
    />
  );
}

export function ItemList({ className, ...props }: React.ComponentProps<'ul'>) {
  return <ul className={cn('flex flex-col gap-2.5', className)} {...props} />;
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
        'flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-3 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between sm:p-4',
        highlighted && 'border-primary/40 bg-primary/5'
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-medium text-foreground">{title}</span>
            {badges}
          </div>
          {meta ? (
            <div className="mt-0.5 text-xs text-muted-foreground">{meta}</div>
          ) : null}
          {children}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">{actions}</div>
      ) : null}
    </li>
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
