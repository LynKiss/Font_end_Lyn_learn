'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../auth-context';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/api-client';
import { Button, Field, Alert, LanguageSwitcher } from '@/components/ui';

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const account = await login({ email, password });
      // Tách luồng: admin vào console quản trị, học viên vào app học.
      router.push(account.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.auth.loginFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-slate-950">{t.auth.loginTitle}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-2 text-sm text-slate-500">{t.auth.loginSubtitle}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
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
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? t.auth.processing : t.auth.signIn}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {t.auth.noAccount}{' '}
        <Link href="/register" className="font-semibold text-blue-700 hover:underline">
          {t.auth.signUp}
        </Link>
      </p>
    </>
  );
}
