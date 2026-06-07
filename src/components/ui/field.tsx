import { type InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

// Input có nhãn, dùng cho mọi form.
export function Field({ label, className = '', ...props }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 ${className}`}
        {...props}
      />
    </div>
  );
}
