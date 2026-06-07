/**
 * Design tokens — nguồn chân lý cho màu sắc/khoảng cách dùng chung.
 * Tailwind là cơ chế style chính; file này gom các giá trị thương hiệu
 * để tái sử dụng trong JS (vd biểu đồ, inline style) và giữ nhất quán.
 */
export const colors = {
  brand: '#4f46e5', // indigo-600
  brandDark: '#4338ca', // indigo-700
  success: '#059669', // emerald-600
  danger: '#dc2626', // red-600
  surface: '#ffffff',
  muted: '#64748b', // slate-500
} as const;

export const radius = {
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
} as const;
