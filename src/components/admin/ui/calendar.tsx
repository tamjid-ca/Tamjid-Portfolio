'use client';

import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from 'lucide-react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Label } from './label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

interface ParsedIsoDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

function parseIsoDate(iso?: string | Date): ParsedIsoDate | null {
  if (!iso) return null;
  if (iso instanceof Date) {
    if (Number.isNaN(iso.getTime())) return null;
    return {
      year: iso.getFullYear(),
      month: iso.getMonth() + 1,
      day: iso.getDate(),
    };
  }

  const trimmed = iso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function formatIsoDate(year: number, monthIndex0: number, day: number): string {
  const normalized = new Date(Date.UTC(year, monthIndex0, day));
  const y = normalized.getUTCFullYear();
  const m = String(normalized.getUTCMonth() + 1).padStart(2, '0');
  const d = String(normalized.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatDisplayDate(iso?: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return '';
  const monthLabel = SHORT_MONTH_NAMES[parsed.month - 1] ?? '';
  return `${monthLabel} ${parsed.day}, ${parsed.year}`;
}

function buildCalendarGrid(
  viewYear: number,
  viewMonthIndex0: number
): Array<{
  iso: string;
  day: number;
  isOutsideMonth: boolean;
}> {
  const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonthIndex0, 1));
  const startWeekday = firstDayOfMonth.getUTCDay(); // 0 = Sun
  const cells: Array<{ iso: string; day: number; isOutsideMonth: boolean }> =
    [];

  for (let i = 0; i < 42; i += 1) {
    const offset = i - startWeekday;
    const cellDate = new Date(Date.UTC(viewYear, viewMonthIndex0, 1 + offset));
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth0 = cellDate.getUTCMonth();
    const cellDay = cellDate.getUTCDate();

    cells.push({
      iso: formatIsoDate(cellYear, cellMonth0, cellDay),
      day: cellDay,
      isOutsideMonth:
        cellYear !== viewYear || cellMonth0 !== viewMonthIndex0,
    });
  }

  return cells;
}

export interface CalendarProps {
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (isoDate: string) => void;
  selected?: string | Date;
  onSelect?: (isoDate: string) => void;
  minDate?: string;
  maxDate?: string;
  fromYear?: number;
  toYear?: number;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

function Calendar({
  id,
  value,
  defaultValue,
  onValueChange,
  selected,
  onSelect,
  minDate,
  maxDate,
  fromYear = 1950,
  toYear,
  disabled = false,
  className,
  'aria-label': ariaLabel = 'Calendar',
}: CalendarProps) {
  const todayIso = React.useMemo(() => getTodayIso(), []);
  const todayParsed = React.useMemo(() => parseIsoDate(todayIso)!, [todayIso]);

  const controlledInput = value ?? selected;
  const isControlled = controlledInput !== undefined;
  const [uncontrolledIso, setUncontrolledIso] = React.useState<string>(
    defaultValue ?? ''
  );

  const activeIso = React.useMemo(() => {
    if (!isControlled) return uncontrolledIso;
    const parsed = parseIsoDate(controlledInput);
    return parsed
      ? formatIsoDate(parsed.year, parsed.month - 1, parsed.day)
      : '';
  }, [controlledInput, isControlled, uncontrolledIso]);

  const initialParsed = parseIsoDate(activeIso) ?? todayParsed;
  const [viewYear, setViewYear] = React.useState<number>(initialParsed.year);
  const [viewMonth0, setViewMonth0] = React.useState<number>(
    initialParsed.month - 1
  );

  React.useEffect(() => {
    const parsed = parseIsoDate(activeIso);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth0(parsed.month - 1);
    }
  }, [activeIso]);

  const effectiveMaxYear = toYear ?? todayParsed.year + 10;
  const minYearBound = Math.min(fromYear, effectiveMaxYear, viewYear);
  const maxYearBound = Math.max(fromYear, effectiveMaxYear, viewYear);

  const years = React.useMemo(() => {
    const list: number[] = [];
    for (let y = maxYearBound; y >= minYearBound; y -= 1) {
      list.push(y);
    }
    return list;
  }, [minYearBound, maxYearBound]);

  const gridCells = React.useMemo(
    () => buildCalendarGrid(viewYear, viewMonth0),
    [viewYear, viewMonth0]
  );

  const minIso = React.useMemo(() => {
    const parsed = parseIsoDate(minDate);
    return parsed
      ? formatIsoDate(parsed.year, parsed.month - 1, parsed.day)
      : null;
  }, [minDate]);

  const maxIso = React.useMemo(() => {
    const parsed = parseIsoDate(maxDate);
    return parsed
      ? formatIsoDate(parsed.year, parsed.month - 1, parsed.day)
      : null;
  }, [maxDate]);

  const isDateDisabled = (iso: string): boolean => {
    if (disabled) return true;
    if (minIso && iso < minIso) return true;
    if (maxIso && iso > maxIso) return true;
    return false;
  };

  const commitDate = (iso: string) => {
    if (isDateDisabled(iso)) return;
    if (!isControlled) {
      setUncontrolledIso(iso);
    }
    const parsed = parseIsoDate(iso);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth0(parsed.month - 1);
    }
    onValueChange?.(iso);
    onSelect?.(iso);
  };

  const shiftMonth = (delta: number) => {
    const shifted = new Date(Date.UTC(viewYear, viewMonth0 + delta, 1));
    setViewYear(shifted.getUTCFullYear());
    setViewMonth0(shifted.getUTCMonth());
  };

  const gridRef = React.useRef<HTMLDivElement | null>(null);

  const handleDayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    cellIso: string
  ) => {
    const parsed = parseIsoDate(cellIso);
    if (!parsed) return;

    let dayDelta = 0;
    if (event.key === 'ArrowLeft') dayDelta = -1;
    else if (event.key === 'ArrowRight') dayDelta = 1;
    else if (event.key === 'ArrowUp') dayDelta = -7;
    else if (event.key === 'ArrowDown') dayDelta = 7;
    else if (event.key === 'Home') dayDelta = -(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay());
    else if (event.key === 'End') dayDelta = 6 - new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
    else return;

    event.preventDefault();
    const targetIso = formatIsoDate(
      parsed.year,
      parsed.month - 1,
      parsed.day + dayDelta
    );
    const targetParsed = parseIsoDate(targetIso);
    if (targetParsed) {
      setViewYear(targetParsed.year);
      setViewMonth0(targetParsed.month - 1);
      requestAnimationFrame(() => {
        const nextBtn = gridRef.current?.querySelector<HTMLButtonElement>(
          `button[data-iso="${targetIso}"]`
        );
        nextBtn?.focus();
      });
    }
  };

  const monthLabel = `${MONTH_NAMES[viewMonth0]} ${viewYear}`;

  return (
    <div
      id={id}
      data-slot="calendar"
      aria-label={ariaLabel}
      className={cn(
        'w-full max-w-[310px] rounded-xl border border-border bg-card p-3 text-card-foreground shadow-portfolio-2 select-none',
        className
      )}
    >
      {/* Header Navigation */}
      <div className="mb-3 flex items-center justify-between gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={disabled}
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
          className="size-8 shrink-0"
        >
          <ChevronLeftIcon className="size-4" />
        </Button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
          <Select
            value={String(viewMonth0)}
            disabled={disabled}
            onValueChange={(nextMonth) => setViewMonth0(Number(nextMonth))}
          >
            <SelectTrigger
              aria-label="Select month"
              className="h-8 min-w-0 flex-1 px-2 text-xs font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTH_NAMES.map((name, idx) => (
                <SelectItem key={name} value={String(idx)}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(viewYear)}
            disabled={disabled}
            onValueChange={(nextYear) => setViewYear(Number(nextYear))}
          >
            <SelectTrigger
              aria-label="Select year"
              className="h-8 w-[82px] shrink-0 px-2 text-xs font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={disabled}
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
          className="size-8 shrink-0"
        >
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>

      {/* Weekday Labels */}
      <div
        className="mb-1 grid grid-cols-7 gap-1 text-center"
        aria-hidden="true"
      >
        {WEEKDAY_LABELS.map((dayLabel) => (
          <div
            key={dayLabel}
            className="py-1 text-[11px] font-medium text-muted-foreground"
          >
            {dayLabel}
          </div>
        ))}
      </div>

      {/* Day Grid */}
      <div
        ref={gridRef}
        role="grid"
        aria-label={monthLabel}
        className="grid grid-cols-7 gap-1"
      >
        {gridCells.map((cell) => {
          const isSelected = activeIso === cell.iso;
          const isToday = todayIso === cell.iso;
          const cellDisabled = isDateDisabled(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              role="gridcell"
              data-slot="calendar-day"
              data-iso={cell.iso}
              data-selected={isSelected ? 'true' : undefined}
              data-today={isToday ? 'true' : undefined}
              data-outside-month={cell.isOutsideMonth ? 'true' : undefined}
              aria-label={cell.iso}
              aria-selected={isSelected}
              disabled={cellDisabled}
              onClick={() => commitDate(cell.iso)}
              onKeyDown={(e) => handleDayKeyDown(e, cell.iso)}
              className={cn(
                'inline-flex size-8 w-full cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-35 sm:size-9',
                cell.isOutsideMonth
                  ? 'text-muted-foreground/55 hover:bg-accent/60 hover:text-foreground'
                  : 'text-foreground hover:bg-accent hover:text-primary',
                isToday &&
                  !isSelected &&
                  'border border-primary/60 text-primary',
                isSelected &&
                  'bg-primary font-semibold text-primary-foreground shadow-portfolio-1 hover:bg-primary hover:text-primary-foreground'
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {/* Footer Quick Jump */}
      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2">
        <span className="font-mono text-[11px] text-muted-foreground">
          {activeIso || 'YYYY-MM-DD'}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled || isDateDisabled(todayIso)}
          onClick={() => commitDate(todayIso)}
          className="h-7 px-2 text-xs text-primary"
        >
          Today
        </Button>
      </div>
    </div>
  );
}

export interface DatePickerFieldProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (isoDate: string) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  fromYear?: number;
  toYear?: number;
  disabled?: boolean;
  required?: boolean;
  allowClear?: boolean;
  name?: string;
  className?: string;
  triggerClassName?: string;
}

function DatePickerField({
  id,
  label,
  hint,
  error,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Select date (YYYY-MM-DD)',
  minDate,
  maxDate,
  fromYear,
  toYear,
  disabled = false,
  required = false,
  allowClear = false,
  name,
  className,
  triggerClassName,
}: DatePickerFieldProps) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [popoverCoords, setPopoverCoords] = React.useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);

  const currentValue = isControlled ? value : uncontrolledValue;
  const displayValue = formatDisplayDate(currentValue);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const updateValue = (nextIso: string) => {
    if (!isControlled) {
      setUncontrolledValue(nextIso);
    }
    onValueChange?.(nextIso);
  };

  React.useLayoutEffect(() => {
    if (!open || !mounted) return;
    const triggerEl = triggerRef.current;
    if (!triggerEl || typeof window === 'undefined') return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const popoverWidth = Math.min(310, window.innerWidth - 24);
    const estimatedHeight = 360;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;

    const fitsBelow = triggerRect.bottom + 8 + estimatedHeight <= vh - margin;
    const top = fitsBelow
      ? triggerRect.bottom + 8
      : Math.max(margin, triggerRect.top - estimatedHeight - 8);

    const left =
      vw < 640
        ? Math.max(margin, (vw - popoverWidth) / 2)
        : Math.max(
            margin,
            Math.min(triggerRect.left, vw - popoverWidth - margin)
          );

    setPopoverCoords({ top, left });
  }, [open, mounted]);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target) ||
        target.closest('[data-slot="select-content"]') ||
        target.closest('[data-radix-popper-content-wrapper]')
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const hasOpenSelect = Boolean(
          document.querySelector('[data-slot="select-content"]')
        );
        if (!hasOpenSelect) {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div
      data-slot="date-picker-field"
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      {label ? (
        <Label htmlFor={fieldId}>
          {label}
          {required ? <span className="text-destructive">*</span> : null}
        </Label>
      ) : null}

      <div className="relative flex min-w-0 items-center gap-1.5">
        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-describedby={describedBy}
          data-invalid={error ? 'true' : undefined}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'flex h-10 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-background/60 px-3 text-left text-sm text-foreground shadow-xs transition-[color,border-color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 data-[invalid=true]:border-destructive',
            !displayValue && 'text-muted-foreground',
            triggerClassName
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 truncate">
            <CalendarIcon className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              {displayValue ? `${displayValue} (${currentValue})` : placeholder}
            </span>
          </span>
        </button>

        {allowClear && currentValue && !disabled ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Clear date"
            onClick={() => updateValue('')}
            className="shrink-0"
          >
            <XIcon className="size-3.5" />
          </Button>
        ) : null}
      </div>

      {name ? (
        <input type="hidden" name={name} value={currentValue} />
      ) : null}

      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {open && mounted
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={label ? `${label} calendar` : 'Date picker'}
              data-slot="date-picker-popover"
              style={{ top: popoverCoords.top, left: popoverCoords.left }}
              className="admin-ui admin-anim-fade fixed z-50 w-[min(310px,calc(100vw-1.5rem))]"
            >
              <Calendar
                value={currentValue}
                minDate={minDate}
                maxDate={maxDate}
                fromYear={fromYear}
                toYear={toYear}
                disabled={disabled}
                onValueChange={(iso) => {
                  updateValue(iso);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              />
            </div>,
            document.body
          )
        : null}
    </div>
  );
}

export { Calendar, DatePickerField };
