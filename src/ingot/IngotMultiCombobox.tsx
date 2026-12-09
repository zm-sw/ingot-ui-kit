import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type JSX,
  type KeyboardEvent,
} from "react";

import { cx } from "./cx";
import { IngotChip } from "./IngotChip";
import { INGOT_COMBOBOX_MAX_RENDERED, type IngotComboboxOption } from "./IngotCombobox";
import { filterOptions, foldOptions, foldQuery } from "./comboboxFilter";
import { ComboboxListbox, comboboxOptionId } from "./comboboxListbox";
import { INPUT_FOCUS_WITHIN, INPUT_FRAME, INPUT_PLACEHOLDER } from "./inputChrome";

/**
 * Picking a SET of values out of many by typing — the carriers a shop
 * offers, the processes a machine can run, the members a task is shared
 * with.
 *
 * It is `IngotCombobox` holding several values instead of one, and it is
 * built from the same parts on purpose: the same ranked, diacritic-folding
 * search (`comboboxFilter.ts`), the same list (`comboboxListbox.tsx`), the
 * same option type. A reader who meets both pickers on one screen sees one
 * list, and a fix to the search reaches both.
 *
 * What differs, and why:
 *
 * - **The chosen values are chips inside the field**, each with its own
 *   cross. `IngotChip` draws them, so a chosen value here looks and
 *   behaves like a chosen value anywhere else in the kit.
 * - **A chosen option leaves the list.** Offering it again would either do
 *   nothing (a set holds a value once) or take it away, and a row whose
 *   click removes something is a surprise nobody asked for.
 * - **A pick keeps the list open and empties the text**, ready for the next
 *   value: choosing three carriers is three picks, not three round trips.
 * - **Backspace in an empty field takes the last chip away** — what every
 *   address field with recipients has taught people to expect.
 * - **Leaving the field drops the half-typed text.** Unlike the one-value
 *   picker it does not guess a choice from it: a set that grows by itself
 *   when the user clicks away is worse than a word that disappears.
 *
 * The kit has no i18n namespace of its own: `label`, `placeholder`,
 * `removeLabel` and the options' texts arrive translated, and the two
 * sentences the list says itself come from the `IngotProvider` dictionary.
 *
 * `ref` reaches the `<input>`, not the wrapper.
 */

export const IngotMultiCombobox = forwardRef<
  HTMLInputElement,
  {
    options: readonly IngotComboboxOption[];
    /** The chosen values, in the order they were chosen. Controlled from outside. */
    values: readonly string[];
    /** The whole new set on every pick and every removal. */
    onChange: (next: string[]) => void;
    /** Translated `aria-label` of the field and of its list. Required. */
    label: string;
    /** Translated placeholder of the typing field ("Add…"). */
    placeholder?: string;
    /**
     * Names the cross on each chip for a screen reader ("Remove PPL").
     * Required: a row of chips otherwise offers several buttons under one
     * name, or none.
     */
    removeLabel: (label: string) => string;
    disabled?: boolean;
    /** Layout only — the screen sets the width, the primitive the look. */
    className?: string;
    /**
     * Anchor for tests, on the wrapper. Each chip carries
     * `${testId}-chip-${value}` and its cross `${testId}-chip-${value}-remove`.
     */
    testId?: string;
  }
>(function IngotMultiCombobox(
  {
    options,
    values,
    onChange,
    label,
    placeholder,
    removeLabel,
    disabled = false,
    className,
    testId,
  },
  ref,
): JSX.Element {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const attach = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  };

  // A chosen value the options do not know (a carrier since retired) is
  // still shown, by its value, so it can be taken away.
  const chosen = useMemo(
    () =>
      values.map(
        (value) =>
          options.find((option) => option.value === value) ?? { value, label: value },
      ),
    [options, values],
  );

  const available = useMemo(
    () => options.filter((option) => !values.includes(option.value)),
    [options, values],
  );
  const folded = useMemo(() => foldOptions(available), [available]);
  const filtered = useMemo(
    () =>
      filterOptions({
        options: available,
        folded,
        query: foldQuery(query.trim()),
        max: INGOT_COMBOBOX_MAX_RENDERED,
      }),
    [available, folded, query],
  );
  const truncated = filtered.length >= INGOT_COMBOBOX_MAX_RENDERED;

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery("");
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current?.contains(event.target as Node) === true) return;
      close();
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, close]);

  function pick(option: IngotComboboxOption): void {
    onChange([...values, option.value]);
    setQuery("");
    // The picked row leaves the list, so the same index now names the row
    // that was below it — the natural next candidate.
    setActiveIndex((index) => Math.min(index, filtered.length - 2));
  }

  function remove(value: string): void {
    onChange(values.filter((item) => item !== value));
    inputRef.current?.focus();
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>): void {
    setQuery(event.target.value);
    setOpen(true);
    setActiveIndex(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(0);
          return;
        }
        setActiveIndex((index) => Math.min(filtered.length - 1, index + 1));
        return;
      case "ArrowUp":
        if (!open) return;
        event.preventDefault();
        setActiveIndex((index) => Math.max(0, index - 1));
        return;
      case "Enter": {
        if (!open) return;
        event.preventDefault();
        const option = filtered[activeIndex];
        if (option !== undefined) pick(option);
        return;
      }
      case "Escape":
        event.preventDefault();
        close();
        return;
      case "Home":
        if (!open) return;
        event.preventDefault();
        setActiveIndex(0);
        return;
      case "End":
        if (!open) return;
        event.preventDefault();
        setActiveIndex(filtered.length - 1);
        return;
      case "Backspace":
        if (query === "" && values.length > 0) {
          event.preventDefault();
          onChange(values.slice(0, -1));
        }
        return;
      default:
    }
  }

  return (
    <div ref={containerRef} className={cx("relative", className)} data-testid={testId}>
      {/* A mouse convenience: a click on the frame's empty space lands in
          the typing field, as it would in a plain input of the same size.
          The keyboard reaches that field directly with Tab. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !disabled) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
        className={cx(
          "flex min-h-[34px] flex-wrap items-center gap-1 px-1.5 py-[3px]",
          INPUT_FRAME,
          disabled ? "cursor-not-allowed border-border bg-surface-2" : "border-border-strong",
          !disabled && INPUT_FOCUS_WITHIN,
        )}
      >
        {chosen.map((option) => (
          <IngotChip
            key={option.value}
            onRemove={() => remove(option.value)}
            removeLabel={removeLabel(option.label)}
            disabled={disabled}
            testId={testId === undefined ? undefined : `${testId}-chip-${option.value}`}
          >
            {option.label}
          </IngotChip>
        ))}
        <input
          ref={attach}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label={label}
          aria-activedescendant={
            open && activeIndex >= 0 ? comboboxOptionId(listboxId, activeIndex) : undefined
          }
          value={query}
          onChange={onInputChange}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={onKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          // The frame draws the border and the focus ring; the input inside
          // it is bare, so the ring goes round the whole field, chips
          // included.
          className={cx(
            "min-w-[6rem] flex-1 border-0 bg-transparent px-1.5 py-1 text-sm text-ink outline-none",
            "disabled:cursor-not-allowed",
            INPUT_PLACEHOLDER,
          )}
        />
      </div>
      {/* With every option chosen there is nothing left to offer, and a
          "no matches" row would claim the search failed. */}
      {open && available.length > 0 && (
        <ComboboxListbox
          id={listboxId}
          label={label}
          options={filtered}
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onPick={pick}
          isSelected={() => false}
          truncatedAt={truncated ? INGOT_COMBOBOX_MAX_RENDERED : null}
        />
      )}
    </div>
  );
});
