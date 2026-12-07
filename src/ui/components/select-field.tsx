import { useId, type ReactNode, type SelectHTMLAttributes } from "react";

export type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  label: string;
  children: ReactNode;
  hint?: string;
  error?: string;
  id?: string;
};

export function SelectField({
  children,
  className = "",
  error,
  hint,
  id,
  label,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={fieldId}>{label}</label>
      <select
        {...props}
        aria-describedby={describedBy}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={`field__control field__control--select ${className}`.trim()}
        id={fieldId}
      >
        {children}
      </select>
      {hint ? <p className="field__hint" id={hintId}>{hint}</p> : null}
      {error ? <p className="field__error" id={errorId}>{error}</p> : null}
    </div>
  );
}
