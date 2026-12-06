'use client';

import { Children, isValidElement, useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes } from 'react';
import { Check, ChevronDown } from 'lucide-react';

type DropdownOption = { value: string; label: ReactNode; disabled?: boolean };
type SelectProps = {
  value?: SelectHTMLAttributes<HTMLSelectElement>['value'];
  defaultValue?: SelectHTMLAttributes<HTMLSelectElement>['defaultValue'];
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  title?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

export function Select({
  value,
  defaultValue,
  onChange,
  children,
  className = '',
  disabled = false,
  required,
  name,
  id,
  title,
  ...ariaProps
}: SelectProps) {
  const generatedId = useId();
  const listId = `${generatedId}-options`;
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ''));
  const [activeIndex, setActiveIndex] = useState(0);
  const currentValue = String(value ?? uncontrolledValue);
  const options: DropdownOption[] = Children.toArray(children)
    .filter(child => isValidElement<{ value?: string | number; disabled?: boolean }>(child) && child.type === 'option')
    .map(child => {
      const option = child as React.ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
      return {
        value: String(option.props.value ?? option.props.children ?? ''),
        label: option.props.children,
        disabled: option.props.disabled,
      };
    });
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === currentValue));
  const selectedOption = options.find(option => option.value === currentValue) ?? options[0];
  const enabledIndexes = options.flatMap((option, index) => option.disabled ? [] : [index]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    optionRefs.current[activeIndex]?.focus();
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [open, activeIndex]);

  function choose(option: DropdownOption) {
    if (option.disabled) return;
    setUncontrolledValue(option.value);
    onChange?.({ target: { value: option.value }, currentTarget: { value: option.value } } as unknown as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    rootRef.current?.querySelector<HTMLButtonElement>('button[role="combobox"]')?.focus();
  }

  function moveActive(direction: -1 | 1) {
    if (!enabledIndexes.length) return;
    const current = enabledIndexes.indexOf(activeIndex);
    const next = current < 0 ? 0 : (current + direction + enabledIndexes.length) % enabledIndexes.length;
    setActiveIndex(enabledIndexes[next]);
  }

  function openAt(index = selectedIndex) {
    setActiveIndex(options[index]?.disabled ? (enabledIndexes[0] ?? 0) : index);
    setOpen(true);
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (open) moveActive(event.key === 'ArrowDown' ? 1 : -1);
      else openAt();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!open) openAt();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  function onOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActiveIndex(event.key === 'Home' ? enabledIndexes[0] ?? 0 : enabledIndexes.at(-1) ?? 0);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>('button[role="combobox"]')?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-required={required || undefined}
        disabled={disabled}
        title={title}
        onClick={() => open ? setOpen(false) : openAt()}
        onKeyDown={onTriggerKeyDown}
        {...ariaProps}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-sm text-slate-800 shadow-sm outline-none transition hover:border-slate-300 focus-visible:border-[#0E6BA8] focus-visible:ring-2 focus-visible:ring-[#0E6BA8]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
      >
        <span className="min-w-0 truncate">{selectedOption?.label ?? 'Choose an option'}</span>
        <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180 text-[#0E6BA8]' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div id={listId} role="listbox" aria-label={ariaProps['aria-label'] || 'Options'} className="absolute inset-x-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-black/5">
          {options.map((option, index) => {
            const selected = option.value === currentValue;
            const active = index === activeIndex;
            return (
              <button
                key={`${option.value}-${index}`}
                ref={element => { optionRefs.current[index] = element; }}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={option.disabled}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(option)}
                onKeyDown={onOptionKeyDown}
                className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${selected ? 'bg-[#EAF4FB] font-semibold text-[#0E6BA8]' : active ? 'bg-slate-50 text-slate-900' : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <span className="truncate">{option.label}</span>
                {selected && <Check size={15} className="shrink-0 text-[#0E6BA8]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
      {name && <input type="hidden" name={name} value={currentValue} />}
    </div>
  );
}
