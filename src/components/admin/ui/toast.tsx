'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XIcon,
} from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'default' | 'success' | 'destructive';

export interface ToastInput {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  variant?: ToastVariant;
  duration?: number;
  action?: React.ReactNode;
}

export interface ToastItem extends ToastInput {
  id: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toasts: ToastItem[];
  toast: (input: ToastInput) => {
    id: string;
    dismiss: () => void;
    update: (patch: Partial<ToastInput>) => void;
  };
  dismiss: (id?: string) => void;
  clearAll: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const DEFAULT_TOAST_DURATION = 4500;
const MAX_TOASTS = 5;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const timersRef = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const counterRef = React.useRef(0);

  const clearTimer = React.useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = React.useCallback(
    (id?: string) => {
      if (!id) {
        for (const timer of timersRef.current.values()) {
          clearTimeout(timer);
        }
        timersRef.current.clear();
        setToasts([]);
        return;
      }
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer]
  );

  const clearAll = React.useCallback(() => {
    dismiss(undefined);
  }, [dismiss]);

  const scheduleDismiss = React.useCallback(
    (id: string, duration?: number) => {
      clearTimer(id);
      const effectiveDuration = duration ?? DEFAULT_TOAST_DURATION;
      if (!Number.isFinite(effectiveDuration) || effectiveDuration <= 0) {
        return;
      }
      const timer = setTimeout(() => {
        dismiss(id);
      }, effectiveDuration);
      timersRef.current.set(id, timer);
    },
    [clearTimer, dismiss]
  );

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const toast = React.useCallback(
    (input: ToastInput) => {
      counterRef.current += 1;
      const id =
        input.id ?? `admin-toast-${Date.now()}-${counterRef.current}`;
      const variant: ToastVariant = input.variant ?? 'default';

      const nextItem: ToastItem = {
        ...input,
        id,
        variant,
      };

      setToasts((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        const updated = [nextItem, ...filtered];
        return updated.slice(0, MAX_TOASTS);
      });

      scheduleDismiss(id, input.duration);

      return {
        id,
        dismiss: () => dismiss(id),
        update: (patch: Partial<ToastInput>) => {
          setToasts((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    ...patch,
                    variant: patch.variant ?? item.variant,
                  }
                : item
            )
          );
          if (patch.duration !== undefined) {
            scheduleDismiss(id, patch.duration);
          }
        },
      };
    },
    [dismiss, scheduleDismiss]
  );

  const value = React.useMemo(
    () => ({ toasts, toast, dismiss, clearAll }),
    [toasts, toast, dismiss, clearAll]
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}

const toastVariants = cva(
  'admin-ui admin-anim-toast pointer-events-auto relative flex w-full min-w-0 items-start gap-3 overflow-hidden rounded-xl border bg-card p-3.5 pr-9 text-card-foreground shadow-portfolio-3 transition-all',
  {
    variants: {
      variant: {
        default: 'border-border',
        success: 'border-emerald-500/45',
        destructive: 'border-destructive/50',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Toast({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof toastVariants>) {
  return (
    <div
      data-slot="toast"
      data-variant={variant}
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="toast-title"
      className={cn('text-sm font-semibold text-foreground', className)}
      {...props}
    />
  );
}

function ToastDescription({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="toast-description"
      className={cn('min-w-0 text-xs leading-relaxed text-light-gray', className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  ...props
}: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="toast-close"
      aria-label="Dismiss notification"
      className={cn(
        'absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
        className
      )}
      {...props}
    >
      <XIcon className="size-3.5" />
    </button>
  );
}

function ToastVariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'success') {
    return (
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 [[data-theme=light]_&]:text-emerald-700">
        <CheckCircle2Icon className="size-3.5" />
      </span>
    );
  }
  if (variant === 'destructive') {
    return (
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <AlertCircleIcon className="size-3.5" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
      <InfoIcon className="size-3.5" />
    </span>
  );
}

function Toaster({ className }: { className?: string }) {
  const { toasts, dismiss } = useToast();

  return (
    <div
      data-slot="toaster"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className={cn(
        'admin-ui pointer-events-none fixed right-0 bottom-0 z-[60] flex max-h-screen w-full flex-col-reverse gap-2 p-3 sm:right-4 sm:bottom-4 sm:max-w-[400px] sm:p-0',
        className
      )}
    >
      {toasts.map((item) => (
        <Toast key={item.id} variant={item.variant}>
          <ToastVariantIcon variant={item.variant} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {item.title ? <ToastTitle>{item.title}</ToastTitle> : null}
            {item.description ? (
              <ToastDescription>{item.description}</ToastDescription>
            ) : null}
            {item.action ? <div className="mt-1.5">{item.action}</div> : null}
          </div>
          <ToastClose onClick={() => dismiss(item.id)} />
        </Toast>
      ))}
    </div>
  );
}

export {
  Toast,
  ToastClose,
  ToastDescription,
  Toaster,
  ToastTitle,
};
