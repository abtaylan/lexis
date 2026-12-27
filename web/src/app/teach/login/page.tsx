'use client';

// app.lexiswords.com/teach/login — Lexis Teach'in kendi giriş sayfası. (auth) grubunun DIŞINDA:
// o grup oturum açılınca /dashboard'a yönlendiriyor.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { authApi } from '@/lib/api';
import { teachApi } from '@/lib/teachApi';
import { useAuth } from '@/store/auth';
import type { User as UserType } from '@/types';
import { LOCALE_META, useLocale } from '@/lib/i18n';
import { teachShell } from '@/lib/teachShellStrings';
import { getErrorMessage } from '@/lib/errors';
import { Button, Input } from '@/components/ui';
import { AppleSignInButton } from '@/components/AppleSignInButton';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { SOCIAL_AUTH_STRINGS } from '@/lib/socialAuthStrings';

/** Yalnız Teach içi adreslere dönülür. */
function nextPath() {
  const raw = new URLSearchParams(window.location.search).get('next');
  return raw && /^\/teach(\/|\?|$)/.test(raw) && !raw.startsWith('/teach/login') ? raw : '/teach';
}

export default function TeachLoginPage() {
  const router = useRouter();
  const { t, locale, uiLocale, setLocale } = useLocale();
  const s = teachShell(locale);
  const { isAuthenticated, isLoading, login: loginToStore, logout, user } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const st = SOCIAL_AUTH_STRINGS[locale] ?? SOCIAL_AUTH_STRINGS.tr!;

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    teachApi.me()
      .then((me) => {
        if (me.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role))) router.replace(nextPath());
        else setDenied(true);
      })
      .catch((e: unknown) => setError(getErrorMessage(e, t('loginErrorMsg'))));
  }, [isAuthenticated, isLoading, router, t]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await authApi.login(form);
      if (!('access_token' in res)) {
        router.push(`/verify-otp?email=${encodeURIComponent(form.email)}&purpose=login&next=${encodeURIComponent(nextPath())}`);
        return;
      }
      localStorage.setItem('lexis_token', res.access_token);
      const me = await authApi.getMe();
      const next: UserType = {
        id: me.id, email: me.email, username: me.username || '', display_name: me.display_name,
        is_admin: me.is_admin ?? me.role === 'admin', role: me.role, daily_goal: me.daily_goal ?? 5,
        native_lang: me.native_lang, learning_lang: me.learning_lang, learning_langs: me.learning_langs,
        created_at: me.created_at || new Date().toISOString(),
        is_premium: me.is_premium, premium_until: me.premium_until, referral_code: me.referral_code,
      };
      loginToStore(res.access_token, next);
    } catch (err) {
      localStorage.removeItem('lexis_token');
      setError(getErrorMessage(err, t('loginErrorMsg')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-theme="dark" className="flex min-h-screen flex-col items-center justify-center bg-[#060b1f] p-5">
      <div className="mb-4 w-full max-w-md text-right">
        <select aria-label={t('interfaceLanguageLabel')} value={uiLocale} onChange={(e) => setLocale(e.target.value as typeof uiLocale)}
          className="rounded-full border border-white/10 bg-[#0d1638] px-3 py-1.5 text-xs text-white">
          {LOCALE_META.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
        </select>
      </div>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0d1638] p-7 shadow-[0_40px_90px_-40px_rgba(76,111,255,0.55)]" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <div className="mb-2 flex items-center gap-3">
          <Image src="/logo-icon.png" alt="Lexis" width={36} height={36} />
          <span className="text-2xl font-extrabold text-white">Lexis <span className="text-[#8FA8FF]">Teach</span></span>
        </div>
        <h1 className="text-lg font-bold text-white">{s.loginTitle}</h1>
        <p className="mb-6 text-sm text-white/55">{s.loginSub}</p>

        {isAuthenticated && denied ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-300">{s.notTeacher} ({user?.email})</p>
            <Button className="w-full" onClick={() => { setDenied(false); logout(); }}>{s.otherAccount}</Button>
            <Link href="/dashboard" className="block text-center text-sm font-medium text-sky-400 hover:underline">{t('dashboard')}</Link>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="space-y-4">
              <Input label={t('emailLabel')} type="email" name="email" autoComplete="username" leftIcon={<Mail size={16} />} required autoFocus
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input label={t('passwordLabel')} type={showPw ? 'text' : 'password'} name="password" autoComplete="current-password" leftIcon={<Lock size={16} />} required
                rightIcon={<button type="button" onClick={() => setShowPw((v) => !v)} className="text-slate-400">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>}
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <div className="text-right">
                <Link href="/forgot-password" className="text-xs font-medium text-sky-400 hover:underline">{t('forgotPasswordLink')}</Link>
              </div>
              {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}
              <Button type="submit" size="lg" loading={busy} className="w-full bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA]">
                {busy ? t('loggingInBtn') : t('loginBtnText')}
              </Button>
            </form>
            <div className="my-4 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-700" />{st.orDivider}<span className="h-px flex-1 bg-slate-700" /></div>
            <div className="flex flex-col gap-2.5">
              <AppleSignInButton label={st.appleBtn} next="/teach/login" onError={() => setError(st.socialError)} />
              <GoogleSignInButton locale={locale} next="/teach/login" onError={() => setError(st.socialError)} />
            </div>
          </>
        )}
        <p className="mt-6 text-center text-xs text-white/40">{s.loginNote}</p>
      </div>
    </div>
  );
}
