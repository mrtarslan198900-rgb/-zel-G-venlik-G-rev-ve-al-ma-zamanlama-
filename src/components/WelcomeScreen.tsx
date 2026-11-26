import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import { HeroShieldEmblem } from './SecurityIllustrations';

interface WelcomeScreenProps {
  onStart: () => void;
  defaultEmail: string;
}

export function WelcomeScreen({ onStart, defaultEmail }: WelcomeScreenProps) {
  const [showSignIn, setShowSignIn] = useState(false);
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Lütfen geçerli bir kurumsal e-posta adresi girin.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Lütfen en az 4 karakterli şifrenizi girin.');
      return;
    }
    setError('');
    onStart();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-8">
      <div className="w-full max-w-5xl rounded-[32px] bg-white/90 backdrop-blur-md border border-[#E1EEEC] shadow-[0_24px_60px_rgba(16,35,37,0.08)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
          {/* Left Showcase Panel */}
          <div className="relative flex flex-col items-center justify-center p-8 sm:p-12 bg-gradient-to-br from-[#DDF2F0] via-[#EEF8F7] to-[#FAF1EA]">
            <div className="self-end mb-4 lg:mb-0 lg:absolute lg:top-6 lg:right-6">
              <div className="w-11 h-11 rounded-2xl bg-white/90 border border-white shadow-sm flex items-center justify-center text-[#149B9B]">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>

            <div className="my-4">
              <HeroShieldEmblem />
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#3F6366]">
              <span>5188 Sayılı Kanun Uyumlu</span>
              <span aria-hidden="true">·</span>
              <span>7/24 Nöbet &amp; Devriye</span>
            </div>
          </div>

          {/* Right Action & Copy Panel */}
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <div className="mb-3 text-sm font-semibold text-[#149B9B] tracking-tight">
              Kalkan Özel Güvenlik
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#102325] tracking-tight leading-[1.15] text-balance">
              Güvenli Alan,
              <br />
              Huzurlu Yaşam
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-[#52696C] max-w-md">
              Tesis güvenliğiniz bizim önceliğimiz. Sertifikalı nöbet planlama, canlı çevre
              denetimi ve 7/24 acil müdahale koordinasyonu tek ekranda.
            </p>

            {!showSignIn ? (
              <div className="mt-8 space-y-5">
                <button
                  type="button"
                  onClick={onStart}
                  className="w-full sm:w-auto min-w-[260px] min-h-[54px] pl-7 pr-2.5 py-2 rounded-full bg-[#149B9B] hover:bg-[#0F8282] active:scale-[0.99] text-white font-semibold text-base flex items-center justify-between gap-4 shadow-[0_12px_28px_rgba(20,155,155,0.28)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#149B9B]"
                >
                  <span>Başlayın</span>
                  <span className="w-10 h-10 rounded-full bg-white text-[#149B9B] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </button>

                <div className="flex items-center gap-2 text-sm text-[#5B6E70]">
                  <span>Zaten hesabınız var mı?</span>
                  <button
                    type="button"
                    onClick={() => setShowSignIn(true)}
                    className="font-semibold text-[#102325] hover:text-[#149B9B] underline underline-offset-4 cursor-pointer min-h-[44px] inline-flex items-center"
                  >
                    Giriş Yap
                  </button>
                </div>

                {/* Tactile step indicators matching reference */}
                <div className="pt-2 flex items-center gap-2" aria-hidden="true">
                  <span className="w-6 h-1.5 rounded-full bg-[#149B9B]" />
                  <span className="w-2 h-1.5 rounded-full bg-[#CFE5E3]" />
                  <span className="w-2 h-1.5 rounded-full bg-[#CFE5E3]" />
                </div>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="mt-7 space-y-4 max-w-sm">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                  >
                    Kurumsal E-posta
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="adiniz@firma.com"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                  >
                    Şifre
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full min-h-[44px] px-4 pr-10 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                    />
                    <Lock className="w-4 h-4 text-[#738A8D] absolute right-3.5 top-3.5" aria-hidden="true" />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#C54B22]">
                    {error}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] px-5 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Giriş Yap
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSignIn(false);
                      setError('');
                    }}
                    className="min-h-[46px] px-4 rounded-full bg-[#EEF5F4] hover:bg-[#E1EEEC] text-[#324B4E] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Geri
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
