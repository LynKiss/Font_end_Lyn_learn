'use client';

import { Card } from '@/components/ui';
import { useI18n } from '@/i18n';

export default function AdminMediaPage() {
  const { t } = useI18n();
  return (
    <AdminOpsPage
      eyebrow="Storage"
      title={t.admin.media}
      items={[
        'Upload audio and image assets through /uploads.',
        'Attach media URLs to listening lessons, vocabulary audio, and course thumbnails.',
        'Review MIME type, size, and usage before publishing content.',
      ]}
    />
  );
}

function AdminOpsPage({ eyebrow, title, items }: { eyebrow: string; title: string; items: string[] }) {
  return (
    <main className="p-6 lg:p-8">
      <Card className="bg-slate-950 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-black">{title}</h1>
      </Card>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {items.map((item, index) => (
          <Card key={item}>
            <p className="text-sm font-semibold text-blue-700">0{index + 1}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
