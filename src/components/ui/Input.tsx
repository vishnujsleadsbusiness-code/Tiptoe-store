"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export const fieldClasses =
  "w-full h-12 rounded-xl border border-line bg-surface px-4 text-sm text-white placeholder:text-subtle transition-colors outline-none focus:border-lime/70 focus:ring-2 focus:ring-lime/15 disabled:opacity-60 aria-[invalid=true]:border-danger/70 aria-[invalid=true]:focus:ring-danger/15";

interface FieldWrapProps {
  label?: string;
  error?: string;
  hint?: ReactNode;
  id: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FieldWrap({ label, error, hint, id, required, children, className }: FieldWrapProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-white/90">
          {label}
          {required && <span className="ml-0.5 text-lime">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends ComponentProps<"input"> {
  label?: string;
  error?: string;
  hint?: ReactNode;
  icon?: ReactNode;
  rightSlot?: ReactNode;
  wrapperClassName?: string;
}

export function Input({ label, error, hint, icon, rightSlot, className, wrapperClassName, id, required, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrap label={label} error={error} hint={hint} id={inputId} required={required} className={wrapperClassName}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle">{icon}</span>}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn(fieldClasses, icon && "pl-11", rightSlot && "pr-12", className)}
          {...props}
        />
        {rightSlot && <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</span>}
      </div>
    </FieldWrap>
  );
}

export function PasswordInput(props: Omit<InputProps, "type" | "rightSlot">) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-subtle hover:text-white"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  );
}

interface TextareaProps extends ComponentProps<"textarea"> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, id, required, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrap label={label} error={error} id={inputId} required={required}>
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(fieldClasses, "h-auto min-h-32 py-3 leading-relaxed", className)}
        {...props}
      />
    </FieldWrap>
  );
}

interface SelectProps extends ComponentProps<"select"> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, className, id, required, ...props }: SelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrap label={label} error={error} id={inputId} required={required}>
      <select
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldClasses,
          "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23a1a1aa%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10",
          className,
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface">
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrap>
  );
}

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className={cn("inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-muted", className)}>
      <input
        id={inputId}
        type="checkbox"
        className="peer h-4.5 w-4.5 cursor-pointer appearance-none rounded-md border border-line-strong bg-surface transition-colors checked:border-lime checked:bg-lime checked:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2308090d%22 stroke-width=%223.5%22><path d=%22M20 6 9 17l-5-5%22/></svg>')] checked:bg-[length:70%] checked:bg-center checked:bg-no-repeat"
        {...props}
      />
      <span className="peer-checked:text-white">{label}</span>
    </label>
  );
}
