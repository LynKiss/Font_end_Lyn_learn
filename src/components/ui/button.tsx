import { type ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'success' | 'ghost';

const variants: Record<Variant, string> = {
  primary: 'bg-blue-700 text-white shadow-sm hover:bg-blue-800',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  success: 'bg-teal-700 text-white shadow-sm hover:bg-teal-800',
  ghost: 'text-blue-700 hover:bg-blue-50',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
