import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen flex-1 bg-slate-950 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="relative hidden overflow-hidden p-10 text-white lg:block">
        <div className="absolute inset-0 learning-grid opacity-20" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <Link href="/" className="text-xl font-black">
            Web_Lyn
          </Link>
          <div>
            <p className="text-sm font-semibold uppercase text-teal-300">AI language learning</p>
            <h1 className="mt-4 max-w-lg text-5xl font-black leading-tight">
              Practice, feedback, review, and progress in one workspace.
            </h1>
            <div className="mt-8 grid max-w-xl gap-3">
              {['Placement-based paths', 'AI writing and speaking feedback', 'Spaced vocabulary review'].map((item) => (
                <div key={item} className="rounded-md border border-white/10 bg-white/10 p-4 backdrop-blur">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-slate-400">English · Chinese · Japanese</p>
        </div>
      </section>
      <section className="flex items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-xl">
          {children}
        </div>
      </section>
    </main>
  );
}
