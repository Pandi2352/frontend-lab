/*
  Menu of actions from a button (not for choosing a form value: use Select for that).
  Usage:
    <DropdownMenu
      triggerIcon={<HiEllipsisVertical />}
      triggerAriaLabel="Actions for resume.pdf"
      items={[
        { id: 'download', label: 'Download', icon: <HiArrowDownTray />, onSelect: download },
        { type: 'separator' },
        { id: 'remove', label: 'Remove', icon: <HiTrash />, danger: true, onSelect: remove },
      ]}
    />
  Keyboard (WAI-ARIA menu button): Enter / Space / ↓ open on the first item, ↑ opens on the last,
  ↑ ↓ move (wraps), Home / End, type a letter to jump, Enter / Space choose, Escape / Tab close.
  The menu is rendered at the end of <body> (portal) with fixed position, so scroll areas and
  overflow: hidden (tables, cards, dialogs) never cut it off. It flips up when there is no room
  below, stays inside the window, follows the button on scroll / resize, and closes when the
  button scrolls out of view.
*/
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { HiChevronDown } from "react-icons/hi2";
import { cn } from "@/lib/cn";

export type DropdownMenuAction = {
  type?: "item";
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  /** Right side text, e.g. a shortcut. */
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
};
export type DropdownMenuItem =
  DropdownMenuAction | { type: "separator" } | { type: "label"; label: string };

export type DropdownMenuProps = {
  items: DropdownMenuItem[];
  triggerLabel?: ReactNode;
  triggerIcon?: ReactNode;
  /** Needed when the trigger is icon only. */
  triggerAriaLabel?: string;
  triggerVariant?: "outline" | "ghost";
  /** Show a chevron after the label. Default true with a label. */
  showChevron?: boolean;
  align?: "start" | "end";
  placement?: "bottom" | "top";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
};

const isAction = (item: DropdownMenuItem): item is DropdownMenuAction =>
  item.type === undefined || item.type === "item";

export function DropdownMenu({
  items,
  triggerLabel,
  triggerIcon,
  triggerAriaLabel,
  triggerVariant = "outline",
  showChevron,
  align = "end",
  placement = "bottom",
  size = "md",
  disabled = false,
  className,
}: DropdownMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const typed = useRef({ text: "", at: 0 });

  const actions = items.filter(isAction);
  const enabled = actions
    .map((a, i) => (a.disabled ? -1 : i))
    .filter((i) => i >= 0);

  useEffect(() => {
    if (open && active >= 0) itemRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Place the menu next to the button (before paint), and keep it there while anything scrolls.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const rect = trigger.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setOpen(false); // the button scrolled out of view
        return;
      }
      const gap = 4;
      const margin = 8;
      menu.style.maxHeight = "";
      const height = menu.offsetHeight;
      const width = menu.offsetWidth;
      const below = window.innerHeight - rect.bottom - gap - margin;
      const above = rect.top - gap - margin;
      const up =
        placement === "top"
          ? above >= height || above > below
          : below < height && above > below;
      const room = up ? above : below;
      if (height > room) menu.style.maxHeight = `${Math.max(room, 120)}px`;
      const shown = Math.min(height, Math.max(room, 120));
      const top = up ? rect.top - gap - shown : rect.bottom + gap;
      const preferredLeft = align === "end" ? rect.right - width : rect.left;
      const left = Math.min(
        Math.max(preferredLeft, margin),
        window.innerWidth - width - margin,
      );
      menu.style.top = `${Math.round(top)}px`;
      menu.style.left = `${Math.round(left)}px`;
      menu.dataset.side = up ? "top" : "bottom";
    };
    place();
    window.addEventListener("scroll", place, true); // capture: any scroll container
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, align, placement]);

  const openAt = (index: number) => {
    setOpen(true);
    setActive(index);
  };
  const close = (focusTrigger = true) => {
    setOpen(false);
    setActive(-1);
    if (focusTrigger) triggerRef.current?.focus();
  };
  const move = (step: 1 | -1) => {
    if (!enabled.length) return;
    const pos = enabled.indexOf(active);
    setActive(enabled[(pos + step + enabled.length) % enabled.length]);
  };
  const choose = (action: DropdownMenuAction) => {
    if (action.disabled) return;
    close();
    action.onSelect();
  };

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (["Enter", " ", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      openAt(enabled[0] ?? -1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openAt(enabled.at(-1) ?? -1);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Home: () => setActive(enabled[0] ?? -1),
      End: () => setActive(enabled.at(-1) ?? -1),
      Escape: () => close(),
      // Focus goes back to the button first, so Tab continues from there (the menu lives at the end of <body>).
      Tab: () => close(),
    };
    if (keys[event.key]) {
      if (event.key !== "Tab") event.preventDefault();
      event.stopPropagation();
      keys[event.key]();
      return;
    }
    // Type-ahead: jump to the next item starting with the typed letters.
    if (event.key.length === 1 && /\S/.test(event.key)) {
      const now = event.timeStamp;
      typed.current = {
        text:
          (now - typed.current.at < 600 ? typed.current.text : "") +
          event.key.toLowerCase(),
        at: now,
      };
      const match = enabled.find((i) =>
        actions[i].label.toLowerCase().startsWith(typed.current.text),
      );
      if (match != null) setActive(match);
    }
  };

  const chevron = showChevron ?? triggerLabel != null;
  // Index of each item among the actions (separators / labels are skipped by the keyboard).
  const actionIndexOf = new Map(actions.map((action, i) => [action, i]));

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        id={`${id}-trigger`}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        aria-label={triggerAriaLabel}
        onClick={() => (open ? close(false) : openAt(-1))}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium text-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50",
          triggerVariant === "outline"
            ? "border border-slate-300 bg-white hover:bg-slate-50"
            : "hover:bg-slate-100",
          size === "sm" ? "h-8" : "h-9",
          triggerLabel != null ? "px-3" : size === "sm" ? "w-8" : "w-9",
        )}
      >
        {triggerIcon != null && (
          <span aria-hidden="true" className="inline-flex [&>svg]:size-4">
            {triggerIcon}
          </span>
        )}
        {triggerLabel}
        {chevron && (
          <HiChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 text-slate-500 transition-transform",
              open && "rotate-180",
            )}
          />
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={`${id}-menu`}
            role="menu"
            aria-labelledby={`${id}-trigger`}
            onKeyDown={onMenuKeyDown}
            style={{ top: 0, left: 0 }}
            className="fixed z-50 min-w-48 overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white p-1"
          >
            {items.map((item, i) => {
              if (item.type === "separator")
                return (
                  <div
                    key={`sep-${i}`}
                    role="separator"
                    className="my-1 h-px bg-slate-200"
                  />
                );
              if (item.type === "label")
                return (
                  <div
                    key={`label-${i}`}
                    role="presentation"
                    className="px-2.5 pt-2 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase"
                  >
                    {item.label}
                  </div>
                );
              const index = actionIndexOf.get(item) ?? -1;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={active === index ? 0 : -1}
                  aria-disabled={item.disabled || undefined}
                  onClick={() => choose(item)}
                  onMouseEnter={() => !item.disabled && setActive(index)}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-sm outline-none",
                    item.disabled
                      ? "cursor-not-allowed text-slate-400"
                      : item.danger
                        ? "text-red-700 focus:bg-red-50"
                        : "text-slate-700 focus:bg-slate-100",
                  )}
                >
                  {item.icon != null && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex shrink-0 [&>svg]:size-4",
                        !item.danger && !item.disabled && "text-slate-500",
                      )}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block">{item.label}</span>
                    {item.description && (
                      <span className="block text-xs text-slate-500">
                        {item.description}
                      </span>
                    )}
                  </span>
                  {item.hint && (
                    <span className="ml-3 text-xs text-slate-400">
                      {item.hint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
