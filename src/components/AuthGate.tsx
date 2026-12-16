import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface Props { onError: (message: string) => void; externalError: string; }
export function AuthGate({ onError, externalError }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); onError(''); setMessage('');
    if (!supabase) return;
    if (password.length < 8) { onError('Şifre en az 8 karakter olmalı.'); return; }
    if (mode === 'signup' && (!fullName.trim() || organizationName.trim().length < 2)) { onError('Ad soyad ve en az 2 karakterli kuruluş adı gerekli.'); return; }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: fullName.trim(), organization_name: organizationName.trim() } } });
        if (error) throw error;
        if (!data.session) setMessage('Kayıt alındı. E-posta adresinizi doğrulayın; ardından giriş yaparak kuruluşunuzu oluşturabilirsiniz.');
      }
    } catch (error) { onError(error instanceof Error ? error.message : 'Kimlik doğrulama başarısız.'); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen flex items-center justify-center bg-[#F4F8F7] p-4"><section className="w-full max-w-md rounded-3xl border border-[#E1EEEC] bg-white p-7 shadow-xl"><div className="text-xs font-bold tracking-wide text-[#149B9B]">KALKAN ÖZEL GÜVENLİK</div><h1 className="mt-3 text-2xl font-bold text-[#102325]">{mode === 'login' ? 'Güvenli giriş' : 'Kuruluş hesabı oluştur'}</h1><p className="mt-2 text-sm text-[#52696C]">Hesabınız yalnızca üye olduğunuz kuruluşların verilerine erişebilir.</p><form onSubmit={submit} className="mt-6 space-y-4">{mode === 'signup' && <><label className="block text-sm font-medium text-[#324B4E]">Ad soyad<input required autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D8E7E5] bg-[#F8FBFA] p-3" /></label><label className="block text-sm font-medium text-[#324B4E]">Kuruluş adı<input required minLength={2} maxLength={160} value={organizationName} onChange={e=>setOrganizationName(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D8E7E5] bg-[#F8FBFA] p-3" placeholder="Özel Güvenlik Şirketi" /></label></>}<label className="block text-sm font-medium text-[#324B4E]">E-posta<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D8E7E5] bg-[#F8FBFA] p-3" /></label><label className="block text-sm font-medium text-[#324B4E]">Şifre<input required type="password" minLength={8} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D8E7E5] bg-[#F8FBFA] p-3" /></label>{(externalError || message) && <p role="status" className="text-sm text-[#A44724]">{externalError || message}</p>}<button disabled={busy} className="w-full rounded-full bg-[#149B9B] px-5 py-3 font-semibold text-white disabled:opacity-50">{busy?'İşleniyor…':mode==='login'?'Giriş yap':'Hesap oluştur'}</button></form><button onClick={()=>{setMode(mode==='login'?'signup':'login');onError('');setMessage('');}} className="mt-5 w-full text-sm font-semibold text-[#0F8282]">{mode==='login'?'Yeni kuruluş hesabı oluştur':'Zaten hesabınız var mı? Giriş yap'}</button></section></main>;
}
