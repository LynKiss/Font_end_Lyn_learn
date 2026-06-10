import { useId, type InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

// Input có nhãn, dùng cho mọi form. Có focus ring + trạng thái lỗi.
export function Field({ label, error, hint, className = '', id, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`mt-1 w-full rounded-md border bg-white px-3 py-2 text-slate-900 outline-none transition focus:ring-2 focus:ring-offset-0 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-400/40'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-400/40'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
