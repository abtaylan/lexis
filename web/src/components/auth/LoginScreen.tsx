'use client';

// Giriş formu: /login ve /teach/login aynı ekranı kullanır (`teacher`).
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { User as UserType } from '@/types';
import { Button, Input, Card } from '@/components/ui';
import { AuthTabs } from '@/components/AuthTabs';
import { useLocale } from '@/lib/i18n';
import { teachApi, teacherHome } from '@/lib/teachApi';
import { teachShell } from '@/lib/teachShellStrings';
import { getErrorMessage } from '@/lib/errors';
import { AppleSignInButton } from '@/components/AppleSignInButton';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { SOCIAL_AUTH_STRINGS } from '@/lib/socialAuthStrings';

function LoginForm({ teacher }: { teacher: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, locale } = useLocale();
  const { login: loginToStore, logout, user: current, isAuthenticated, isLoading } = useAuth();
  const ts = teachShell(locale);
  const [denied, setDenied] = useState(false);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const st = SOCIAL_AUTH_STRINGS[locale] ?? SOCIAL_AUTH_STRINGS.tr!;
  const handleSocialError = () => setError(st.socialError);

  // KULLANICI İSTEĞİ (18 Eylül 2026): api.ts'teki 401 interceptor'ı, oturum
  // süresi dolduğunda kullanıcıyı kaldığı sayfayı (`next`) query param'ı
  // olarak taşıyarak buraya yönlendiriyor. Açık yönlendirme (open redirect)
  // riskine karşı sadece "/" ile başlayan, "//" ile başlamayan göreli
  // path'ler kabul ediliyor.
  const rawNext = searchParams.get('next');
  const safeNext = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : null;
  const dashboardFor = (role?: string) => (role === 'admin' || role === 'admin_readonly' ? '/admin' : '/dashboard');

  // Öğretmen girişi: oturum açıksa yetki denetlenir; yetkili Teach'e, yetkisiz uyarıya gider.
  useEffect(() => {
    if (!teacher || isLoading || !isAuthenticated) return;
    teachApi.me()
      .then((me) => {
        const staff = me.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role));
        if (staff) router.replace(safeNext?.startsWith('/teach') && !safeNext.startsWith('/teach/login') ? safeNext : '/teach');
        else setDenied(true);
      })
      .catch((e: unknown) => setError(getErrorMessage(e, t('loginErrorMsg'))));
  }, [teacher, isAuthenticated, isLoading, router, safeNext, t]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authApi.login(form);

      // KULLANICI İSTEĞİ (7-8 Eylül 2026): "OTP sadece üye olurken/kayıt
      // sonrası ilk girişte gelsin, sonraki girişlerde gerek yok" — mobil
      // tarafta zaten uygulanmıştı (mobile/src/app/(auth)/login.tsx), web
      // burada eksikti: backend 'access_token' ile DİREKT dönse bile web
      // hep /verify-otp'a yönlendiriyordu, kullanıcı her girişte OTP
      // ekranına düşüyordu. Artık backend cevabında 'access_token' varsa
      // (yani bu email için daha önce en az bir kez doğrulanmışsa) OTP
      // ekranına hiç gitmeden doğrudan oturum açılıp dashboard'a geçiliyor;
      // 'pending: true' geldiyse (kayıt sonrası ilk giriş) eskisi gibi OTP
      // ekranına yönlendiriliyor.
      if ('access_token' in res) {
        localStorage.setItem('lexis_token', res.access_token);
        const me = await authApi.getMe();
        const user: UserType = {
          id: me.id,
          email: me.email,
          username: me.username || '',
          display_name: me.display_name,
          is_admin: me.is_admin ?? me.role === 'admin',
          role: me.role,
          daily_goal: me.daily_goal ?? 5,
          native_lang: me.native_lang,
          learning_lang: me.learning_lang,
          learning_langs: me.learning_langs,
          created_at: me.created_at || new Date().toISOString(),
          // KOK NEDEN DUZELTMESI (27 Kasim 2026, Behcet'in kullanici raporu --
          // "premium uyeyim ama her girişte degilmis gibi oluyor"): /auth/me
          // bu alanlari ZATEN dogru donduruyordu ama burada kurulan User
          // nesnesine hic kopyalanmiyordu -- sonuc undefined (=falsy), ve
          // login() bunu localStorage'a YAZIP eski dogru degerin ustune
          // yaziyordu. /premium sayfasina gidince subscriptionApi.getStatus()
          // ile duzeliyordu ama bir sonraki girişte tekrar kayboluyordu.
          is_premium: me.is_premium,
          premium_until: me.premium_until,
          referral_code: me.referral_code,
        };
        loginToStore(res.access_token, user);
        if (teacher) return; // yönlendirmeyi yukarıdaki yetki denetimi yapar
        router.push(safeNext ?? await teacherHome(dashboardFor(user.role)));
        return;
      }

      const target = safeNext ?? (teacher ? '/teach' : null);
      const otpNext = target ? `&next=${encodeURIComponent(target)}` : '';
      router.push(`/verify-otp?email=${encodeURIComponent(form.email)}&purpose=login${otpNext}`);
    } catch (err) {
      localStorage.removeItem('lexis_token');
      setError(getErrorMessage(err, t('loginErrorMsg')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="lg" className="border-0 shadow-xl shadow-slate-200/60 dark:border dark:border-white/10 dark:bg-[#0d1638] dark:shadow-[0_40px_90px_-40px_rgba(76,111,255,0.55)]">
      <AuthTabs active="login" teacher={teacher} />
      <div className="mb-8 flex items-center gap-3">
        <div className="w-11 h-11 bg-sky-500 rounded-xl flex items-center justify-center shrink-0 p-2">
          <Image src="/logo-icon.png" alt="Lexis" width={28} height={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{teacher ? ts.loginTitle : t('loginTitle')}</h1>
      </div>

      {denied && isAuthenticated ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            <p className="font-semibold">{ts.notTeacher} ({current?.email})</p>
            <p className="mt-1">{ts.loginNote}</p>
          </div>
          <Button className="w-full" size="lg" onClick={() => { setDenied(false); logout(); }}>{ts.otherAccount}</Button>
          <Link href="/dashboard" className="block text-center text-sm text-sky-600 dark:text-sky-400 font-medium hover:underline">{t('dashboard')}</Link>
        </div>
      ) : (<>
      {safeNext && !safeNext.startsWith('/join/') && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-100 dark:border-sky-500/20 px-4 py-3 text-sm text-sky-700 dark:text-sky-400">
          <span>{t('sessionExpiredNotice')}</span>
          <Link href={safeNext} className="inline-flex items-center gap-1 font-medium hover:underline shrink-0">
            <ArrowLeft size={14} />
            {t('backToPageBtn')}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={t('emailLabel')}
          type="email"
          name="email"
          autoComplete="username"
          value={form.email}
          onChange={handleChange}
          leftIcon={<Mail size={16} />}
          required
          autoFocus
        />

        <div>
          <Input
            label={t('passwordLabel')}
            type={showPw ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            leftIcon={<Lock size={16} />}
            rightIcon={
              <button type="button" onClick={() => setShowPw((v) => !v)} className="text-slate-400 hover:text-slate-600 hover:dark:text-slate-300">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            required
          />
          <div className="text-right mt-1.5">
            <Link href="/forgot-password" className="text-xs text-sky-600 dark:text-sky-400 font-medium hover:underline">
              {t('forgotPasswordLink')}
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full mt-2 bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] hover:brightness-110" size="lg" loading={loading}>
          {loading ? t('loggingInBtn') : t('loginBtnText')}
        </Button>
      </form>

      <div className="flex items-center gap-3 mt-6">
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        <span className="text-xs font-medium text-slate-400">{st.orDivider}</span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
      </div>

      <div className="flex flex-col gap-2.5 mt-4">
        <AppleSignInButton label={st.appleBtn} next={teacher ? '/teach/login' : undefined} onError={handleSocialError} />
        <GoogleSignInButton locale={locale} next={teacher ? '/teach/login' : undefined} onError={handleSocialError} />
      </div>

      <p className="relative z-10 text-center text-sm text-slate-400 mt-6">
        {t('noAccountQuestion')}{' '}
        <Link href={teacher ? '/teach/register' : '/register'} className="text-sky-600 dark:text-sky-400 font-medium hover:underline">
          {t('registerLinkText')}
        </Link>
      </p>
      </>)}
    </Card>
  );
}

export function LoginScreen({ teacher = false }: { teacher?: boolean }) {
  return (
    <Suspense fallback={null}>
      <LoginForm teacher={teacher} />
    </Suspense>
  );
}
