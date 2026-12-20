'use client';

import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface TooltipProviderContextValue {
  delayDuration: number;
}

const TooltipProviderContext = React.createContext<TooltipProviderContextValue>({
  delayDuration: 250,
});

export interface TooltipProviderProps {
  children: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
}

function TooltipProvider({
  children,
  delayDuration = 250,
}: TooltipProviderProps) {
  const value = React.useMemo(() => ({ delayDuration }), [delayDuration]);
  return (
    <TooltipProviderContext.Provider value={value}>
      {children}
    </TooltipProviderContext.Provider>
  );
}

interface TooltipContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  delayDuration: number;
  tooltipId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

export interface TooltipProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
}

function Tooltip({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration,
}: TooltipProps) {
  const provider = React.useContext(TooltipProviderContext);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const tooltipId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  const value = React.useMemo(
    () => ({
      open,
      setOpen,
      delayDuration: delayDuration ?? provider.delayDuration,
      tooltipId,
      triggerRef,
    }),
    [open, setOpen, delayDuration, provider.delayDuration, tooltipId]
  );

  return (
    <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>
  );
}

export interface TooltipTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

function TooltipTrigger({
  asChild = false,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: TooltipTriggerProps) {
  const ctx = React.useContext(TooltipContext);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  const scheduleOpen = () => {
    if (!ctx) return;
    clearTimer();
    if (ctx.delayDuration <= 0) {
      ctx.setOpen(true);
      return;
    }
    timerRef.current = setTimeout(() => {
      ctx.setOpen(true);
    }, ctx.delayDuration);
  };

  const closeImmediately = () => {
    clearTimer();
    ctx?.setOpen(false);
  };

  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      ref={(node: HTMLElement | null) => {
        if (ctx) {
          ctx.triggerRef.current = node;
        }
      }}
      data-slot="tooltip-trigger"
      data-state={ctx?.open ? 'open' : 'closed'}
      aria-describedby={ctx?.open ? ctx.tooltipId : undefined}
      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
        onMouseEnter?.(e);
        scheduleOpen();
      }}
      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
        onMouseLeave?.(e);
        closeImmediately();
      }}
      onFocus={(e: React.FocusEvent<HTMLButtonElement>) => {
        onFocus?.(e);
        if (ctx) {
          clearTimer();
          ctx.setOpen(true);
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLButtonElement>) => {
        onBlur?.(e);
        closeImmediately();
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(e);
        if (e.key === 'Escape') {
          closeImmediately();
        }
      }}
      {...(asChild ? {} : { type: props.type ?? 'button' })}
      {...props}
    />
  );
}

export interface TooltipContentProps extends React.ComponentProps<'div'> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
  align?: 'start' | 'center' | 'end';
  hidden?: boolean;
}

function TooltipContent({
  className,
  children,
  side = 'top',
  sideOffset = 6,
  align = 'center',
  hidden = false,
  style,
  ...props
}: TooltipContentProps) {
  const ctx = React.useContext(TooltipContext);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const [coords, setCoords] = React.useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isOpen = Boolean(ctx?.open) && !hidden;

  React.useLayoutEffect(() => {
    if (!isOpen || !mounted) return;
    const triggerEl = ctx?.triggerRef.current;
    const contentEl = contentRef.current;
    if (!triggerEl || !contentEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const contentRect = contentEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;

    let top = 0;
    let left = 0;

    if (side === 'top' || side === 'bottom') {
      top =
        side === 'top'
          ? triggerRect.top - contentRect.height - sideOffset
          : triggerRect.bottom + sideOffset;

      if (align === 'start') {
        left = triggerRect.left;
      } else if (align === 'end') {
        left = triggerRect.right - contentRect.width;
      } else {
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
      }
    } else {
      left =
        side === 'left'
          ? triggerRect.left - contentRect.width - sideOffset
          : triggerRect.right + sideOffset;

      if (align === 'start') {
        top = triggerRect.top;
      } else if (align === 'end') {
        top = triggerRect.bottom - contentRect.height;
      } else {
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
      }
    }

    left = Math.max(margin, Math.min(left, vw - contentRect.width - margin));
    top = Math.max(margin, Math.min(top, vh - contentRect.height - margin));

    setCoords({ top, left });
  }, [isOpen, mounted, side, sideOffset, align, ctx?.triggerRef]);

  if (!ctx || !isOpen || !mounted) {
    return null;
  }

  return createPortal(
    <div
      ref={contentRef}
      id={ctx.tooltipId}
      role="tooltip"
      data-slot="tooltip-content"
      data-side={side}
      data-state="open"
      style={{ top: coords.top, left: coords.left, ...style }}
      className={cn(
        'admin-ui admin-anim-fade pointer-events-none fixed z-[70] max-w-[min(20rem,calc(100vw-1rem))] rounded-lg border border-border bg-popover px-3 py-1.5 text-xs font-medium text-popover-foreground shadow-portfolio-2',
        className
      )}
      {...props}
    >
      {children}
    </div>,
    document.body
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
