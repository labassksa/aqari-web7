'use client';
import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { sendOtp } from '@/lib/auth.api';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 9) {
      setError('أدخل رقم جوال صحيح (9 أرقام)');
      return;
    }

    const fullPhone = '+966' + digits;
    setLoading(true);
    try {
      await sendOtp(fullPhone);
      sessionStorage.setItem('aqar_otp_phone', fullPhone);
      router.push('/otp');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'حدث خطأ، حاول مرة أخرى');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex items-center justify-center px-4">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-lg p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-4xl font-black text-[#F5A623]">أقورا</span>
          </Link>
          <h1 className="mt-4 text-xl font-bold text-[#222222]">تسجيل الدخول</h1>
          <p className="mt-1 text-sm text-[#717171]">أدخل رقم جوالك للمتابعة</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#222222] mb-1.5">
              رقم الجوال
            </label>
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:border-[#F5A623] transition-colors" dir="ltr">
              <span className="px-3 py-3 bg-gray-50 text-[#717171] text-sm border-r border-gray-200 shrink-0 select-none">
                +966
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={9}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                placeholder="5XXXXXXXX"
                className="flex-1 px-3 py-3 text-sm outline-none bg-white"
                autoComplete="tel-national"
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-[#F5A623] hover:bg-[#E09400] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                جاري الإرسال...
              </>
            ) : (
              'إرسال رمز التحقق'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
