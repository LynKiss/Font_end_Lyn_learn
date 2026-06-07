type Tone = 'error' | 'success' | 'info';

const tones: Record<Tone, string> = {
  error: 'bg-red-50 text-red-700',
  success: 'bg-emerald-50 text-emerald-700',
  info: 'bg-slate-100 text-slate-700',
};

export function Alert({
  tone = 'info',
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-lg px-4 py-2 text-sm ${tones[tone]}`}>{children}</div>
  );
}
