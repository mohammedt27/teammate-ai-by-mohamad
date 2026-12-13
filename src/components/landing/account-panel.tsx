import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/utils/supabase";
import { Button } from "@/components/ui/button";

const fields = ["full_name", "university", "department", "academic_year", "skills", "bio"] as const;
type Field = typeof fields[number];
const empty = { full_name: "", university: "", department: "", academic_year: "", skills: "", bio: "" };
export function AccountPanel({ language, initialMode }: { language: "ar" | "en"; initialMode: "login" | "signup" }) {
  const ar = language === "ar";
  const tr = (a: string, e: string) => ar ? a : e;
  const [mode, setMode] = useState(initialMode);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState(empty);
  const uid = session?.user.id;
  useEffect(() => {
    const client = getSupabase();
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    let active = true;
    setLoaded(false);
    setProfile(empty);
    if (uid) {
      void getSupabase().from("profiles").select("full_name,university,department,academic_year,skills,bio").eq("id", uid).single().then(({ data, error }) => {
        if (!active) return;
        if (error || !data) { setMessage(ar ? "تعذر تحميل الملف الشخصي." : "Could not load profile."); return; }
        setProfile({ full_name: data.full_name ?? "", university: data.university ?? "", department: data.department ?? "", academic_year: data.academic_year ?? "", skills: (data.skills ?? []).join(", "), bio: data.bio ?? "" });
        setLoaded(true);
      });
    }
    return () => { active = false; };
  }, [uid, ar]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const client = getSupabase();
      if (uid) {
        if (!loaded) return;
        const { error } = await client.from("profiles").update({ ...profile, skills: profile.skills.split(/[,،]/).map(s => s.trim()).filter(Boolean) }).eq("id", uid).select("id").single();
        if (error) throw error;
        setMessage(tr("تم حفظ الملف الشخصي.", "Profile saved."));
      } else if (mode === "signup") {
        const { error } = await client.auth.signUp({ email, password, options: { data: { full_name: profile.full_name.trim() }, emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setMessage(tr("تحقق من بريدك الإلكتروني لتأكيد الحساب إن طُلب ذلك.", "Check your email to confirm your account if required."));
        setPassword("");
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setPassword("");
      }
    } catch { setMessage(tr("تعذر إكمال العملية. تحقق من البيانات وحاول مجدداً.", "Could not complete the request. Check your details and try again.")); }
    finally { setBusy(false); }
  }
  const labels: Record<Field, string> = { full_name: tr("الاسم الكامل","Full name"), university: tr("الجامعة","University"), department: tr("القسم","Department"), academic_year: tr("المرحلة الدراسية","Academic year"), skills: tr("المهارات (مفصولة بفاصلة)","Skills (comma separated)"), bio: tr("نبذة شخصية","Bio") };
  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";
  if (!ready) return <p role="status">{tr("جارٍ التحميل…","Loading…")}</p>;
  return <div className="max-h-[65vh] overflow-y-auto px-1 text-start">
    <form onSubmit={submit} className="grid gap-3">
      {uid ? <><p>{session?.user.email}</p>{fields.map(f => <label key={f} className="grid gap-1 text-sm">{labels[f]}<input className={inputClass} value={profile[f]} disabled={!loaded || busy} maxLength={f === "bio" ? 1000 : 200} onChange={e => setProfile(p => ({ ...p, [f]: e.target.value }))}/></label>)}</> : <>
        {mode === "signup" && <label className="grid gap-1 text-sm">{labels.full_name}<input required maxLength={200} className={inputClass} value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} autoComplete="name"/></label>}
        <label className="grid gap-1 text-sm">{tr("البريد الإلكتروني","Email")}<input required type="email" dir="ltr" autoComplete="email" className={inputClass} value={email} onChange={e => setEmail(e.target.value)}/></label>
        <label className="grid gap-1 text-sm">{tr("كلمة المرور","Password")}<input required type="password" minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} className={inputClass} value={password} onChange={e => setPassword(e.target.value)}/></label>
      </>}
      <Button variant="hero" type="submit" disabled={busy || (!!uid && !loaded)}>{busy ? tr("جارٍ التنفيذ…","Working…") : uid ? tr("حفظ الملف الشخصي","Save profile") : mode === "signup" ? tr("إنشاء حساب","Create account") : tr("تسجيل الدخول","Sign in")}</Button>
    </form>
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}
    <Button variant="ghost" className="mt-2" disabled={busy} onClick={async () => {
      setMessage(""); setPassword("");
      if (!uid) { setMode(m => m === "login" ? "signup" : "login"); return; }
      setBusy(true);
      try { const { error } = await getSupabase().auth.signOut(); if (error) throw error; setMode("login"); }
      catch { setMessage(tr("تعذر تسجيل الخروج.","Sign out failed.")); }
      finally { setBusy(false); }
    }}>{uid ? tr("تسجيل الخروج","Sign out") : mode === "login" ? tr("إنشاء حساب جديد","Create an account") : tr("لدي حساب بالفعل","Already have an account")}</Button>
  </div>;
}
