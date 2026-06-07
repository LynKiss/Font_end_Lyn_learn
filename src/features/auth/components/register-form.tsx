'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../auth-context';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/api-client';
import { Button, Field, Alert, LanguageSwitcher } from '@/components/ui';

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const { t } = useI18n();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ displayName, email, password });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.auth.registerFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-slate-950">{t.auth.registerTitle}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-2 text-sm text-slate-500">{t.auth.registerSubtitle}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field
          label={t.auth.displayName}
          type="text"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Nguyễn Văn A"
        />
        <Field
          label={t.auth.email}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <Field
          label={t.auth.password}
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.auth.passwordHint}
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? t.auth.processing : t.auth.signUp}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {t.auth.haveAccount}{' '}
        <Link href="/login" className="font-semibold text-blue-700 hover:underline">
          {t.auth.signIn}
        </Link>
      </p>
    </>
  );
}
