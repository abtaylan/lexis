// src/components/PageLoading.tsx — oturum hazırlanırken gösterilen sade yükleniyor göstergesi.
export function PageLoading() {
  return (
    <div role="status" aria-label="Loading" className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
    </div>
  );
}
