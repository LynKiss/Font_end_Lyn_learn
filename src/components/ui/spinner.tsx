export function Spinner({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <p className="text-slate-500">{label}</p>
    </div>
  );
}
