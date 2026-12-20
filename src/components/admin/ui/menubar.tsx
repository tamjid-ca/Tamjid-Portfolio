'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface MenuEntry {
  value: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

interface MenubarContextValue {
  activeMenu: string | null;
  setActiveMenu: (value: string | null) => void;
  registerMenu: (entry: MenuEntry) => () => void;
  moveFocus: (currentValue: string, direction: 'next' | 'prev') => void;
}

const MenubarContext = React.createContext<MenubarContextValue | null>(null);

interface MenubarMenuContextValue {
  menuValue: string;
  isOpen: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
}

const MenubarMenuContext = React.createContext<MenubarMenuContextValue | null>(
  null
);

function Menubar({ className, children, ...props }: React.ComponentProps<'div'>) {
  const [activeMenu, setActiveMenu] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const menusRef = React.useRef<MenuEntry[]>([]);

  const registerMenu = React.useCallback((entry: MenuEntry) => {
    menusRef.current = [
      ...menusRef.current.filter((item) => item.value !== entry.value),
      entry,
    ];
    return () => {
      menusRef.current = menusRef.current.filter(
        (item) => item.value !== entry.value
      );
    };
  }, []);

  const moveFocus = React.useCallback(
    (currentValue: string, direction: 'next' | 'prev') => {
      const entries = menusRef.current.filter(
        (entry) => entry.triggerRef.current && !entry.triggerRef.current.disabled
      );
      if (entries.length === 0) return;
      const currentIndex = entries.findIndex(
        (entry) => entry.value === currentValue
      );
      const nextIndex =
        currentIndex === -1
          ? 0
          : direction === 'next'
            ? (currentIndex + 1) % entries.length
            : (currentIndex - 1 + entries.length) % entries.length;
      const nextEntry = entries[nextIndex];
      if (!nextEntry) return;
      nextEntry.triggerRef.current?.focus();
      setActiveMenu((prev) => (prev !== null ? nextEntry.value : null));
    },
    []
  );

  React.useEffect(() => {
    if (activeMenu === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setActiveMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const current = menusRef.current.find(
          (entry) => entry.value === activeMenu
        );
        setActiveMenu(null);
        current?.triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeMenu]);

  const contextValue = React.useMemo(
    () => ({ activeMenu, setActiveMenu, registerMenu, moveFocus }),
    [activeMenu, registerMenu, moveFocus]
  );

  return (
    <MenubarContext.Provider value={contextValue}>
      <div
        ref={rootRef}
        role="menubar"
        data-slot="menubar"
        className={cn(
          'flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-xs',
          className
        )}
        {...props}
      >
        {children}
      </div>
    </MenubarContext.Provider>
  );
}

function MenubarMenu({
  value,
  children,
}: {
  value?: string;
  children: React.ReactNode;
}) {
  const menubar = React.useContext(MenubarContext);
  const autoId = React.useId();
  const menuValue = value ?? autoId;
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const triggerId = React.useId();
  const contentId = React.useId();

  React.useEffect(() => {
    if (!menubar) return;
    return menubar.registerMenu({ value: menuValue, triggerRef });
  }, [menubar, menuValue]);

  const isOpen = menubar?.activeMenu === menuValue;

  const contextValue = React.useMemo<MenubarMenuContextValue>(
    () => ({
      menuValue,
      isOpen,
      triggerRef,
      contentRef,
      triggerId,
      contentId,
    }),
    [menuValue, isOpen, triggerId, contentId]
  );

  return (
    <MenubarMenuContext.Provider value={contextValue}>
      <div data-slot="menubar-menu" className="relative inline-flex">
        {children}
      </div>
    </MenubarMenuContext.Provider>
  );
}

function MenubarTrigger({
  className,
  onClick,
  onMouseEnter,
  onKeyDown,
  ...props
}: React.ComponentProps<'button'>) {
  const menubar = React.useContext(MenubarContext);
  const menu = React.useContext(MenubarMenuContext);

  const isOpen = Boolean(menu?.isOpen);

  const focusFirstMenuItem = () => {
    requestAnimationFrame(() => {
      const firstItem = menu?.contentRef.current?.querySelector<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled])'
      );
      firstItem?.focus();
    });
  };

  return (
    <button
      ref={menu?.triggerRef}
      id={menu?.triggerId}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={isOpen ? menu?.contentId : undefined}
      data-slot="menubar-trigger"
      data-state={isOpen ? 'open' : 'closed'}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !menubar || !menu) return;
        menubar.setActiveMenu(isOpen ? null : menu.menuValue);
      }}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (menubar && menu && menubar.activeMenu !== null && !isOpen) {
          menubar.setActiveMenu(menu.menuValue);
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!menubar || !menu) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          menubar.moveFocus(menu.menuValue, 'next');
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          menubar.moveFocus(menu.menuValue, 'prev');
        } else if (
          event.key === 'ArrowDown' ||
          event.key === 'Enter' ||
          event.key === ' '
        ) {
          event.preventDefault();
          menubar.setActiveMenu(menu.menuValue);
          focusFirstMenuItem();
        }
      }}
      className={cn(
        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-light-gray transition-colors outline-none select-none hover:bg-accent hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-accent data-[state=open]:text-primary',
        className
      )}
      {...props}
    />
  );
}

function MenubarContent({
  className,
  align = 'start',
  style,
  onKeyDown,
  ...props
}: React.ComponentProps<'div'> & {
  align?: 'start' | 'center' | 'end';
}) {
  const menubar = React.useContext(MenubarContext);
  const menu = React.useContext(MenubarMenuContext);
  const [shiftX, setShiftX] = React.useState(0);

  const isOpen = Boolean(menu?.isOpen);

  React.useLayoutEffect(() => {
    if (!isOpen) {
      setShiftX(0);
      return;
    }
    const el = menu?.contentRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const margin = 8;
    if (rect.right > vw - margin) {
      setShiftX(-(rect.right - (vw - margin)));
    } else if (rect.left < margin) {
      setShiftX(margin - rect.left);
    } else {
      setShiftX(0);
    }
  }, [isOpen, menu?.contentRef]);

  if (!menu || !isOpen) {
    return null;
  }

  const getEnabledItems = (): HTMLButtonElement[] =>
    Array.from(
      menu.contentRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled])'
      ) ?? []
    );

  return (
    <div
      ref={menu.contentRef}
      id={menu.contentId}
      role="menu"
      aria-labelledby={menu.triggerId}
      data-slot="menubar-content"
      data-state="open"
      style={
        shiftX !== 0
          ? { transform: `translateX(${shiftX}px)`, ...style }
          : style
      }
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const items = getEnabledItems();
        const activeIndex = items.findIndex(
          (item) => item === document.activeElement
        );

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const next = items[(activeIndex + 1) % Math.max(1, items.length)];
          next?.focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          const prev =
            items[
              (activeIndex - 1 + items.length) % Math.max(1, items.length)
            ];
          prev?.focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          items[0]?.focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          items[items.length - 1]?.focus();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          menubar?.moveFocus(menu.menuValue, 'next');
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          menubar?.moveFocus(menu.menuValue, 'prev');
        }
      }}
      className={cn(
        'admin-ui admin-anim-fade absolute top-full z-50 mt-1.5 min-w-[12rem] max-w-[calc(100vw-1rem)] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-portfolio-2',
        align === 'start' && 'left-0',
        align === 'center' && 'left-1/2 -translate-x-1/2',
        align === 'end' && 'right-0',
        className
      )}
      {...props}
    />
  );
}

function MenubarGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      data-slot="menubar-group"
      className={cn('flex flex-col gap-0.5', className)}
      {...props}
    />
  );
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<'div'> & { inset?: boolean }) {
  return (
    <div
      data-slot="menubar-label"
      data-inset={inset ? '' : undefined}
      className={cn(
        'px-2.5 py-1.5 text-xs font-semibold text-muted-foreground data-[inset]:pl-8',
        className
      )}
      {...props}
    />
  );
}

function MenubarItem({
  className,
  inset,
  variant = 'default',
  disabled = false,
  onClick,
  onSelect,
  ...props
}: React.ComponentProps<'button'> & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
  onSelect?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const menubar = React.useContext(MenubarContext);

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      data-slot="menubar-item"
      data-inset={inset ? '' : undefined}
      data-variant={variant}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.(event);
        if (!event.defaultPrevented) {
          menubar?.setActiveMenu(null);
        }
      }}
      className={cn(
        'relative flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-popover-foreground transition-colors outline-none select-none hover:bg-accent hover:text-primary focus-visible:bg-accent focus-visible:text-primary disabled:pointer-events-none disabled:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/15 data-[variant=destructive]:focus-visible:bg-destructive/15 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
        className
      )}
      {...props}
    />
  );
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      role="separator"
      data-slot="menubar-separator"
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  );
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}

export {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
};
