import type { Language } from "@/components/landing/content";

/**
 * Bilingual copy for the auth flow. Kept next to the auth components so the
 * landing page's content module stays landing-only.
 */
export interface AuthCopy {
  signInTitle: string;
  signInDescription: string;
  signUpTitle: string;
  signUpDescription: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  passwordPlaceholder: string;
  passwordHint: string;
  submitSignIn: string;
  submitSignUp: string;
  google: string;
  or: string;
  noAccount: string;
  haveAccount: string;
  switchToSignUp: string;
  switchToSignIn: string;
  confirmNoticeTitle: string;
  confirmNoticeText: string;
  forgotPassword: string;
  forgotTitle: string;
  forgotDescription: string;
  forgotSubmit: string;
  forgotSentTitle: string;
  forgotSentText: string;
  updatePasswordTitle: string;
  updatePasswordDescription: string;
  newPassword: string;
  newPasswordPlaceholder: string;
  updateSubmit: string;
  updateSuccess: string;
  backToSignIn: string;
  signOut: string;
  notConfigured: string;
  errors: {
    invalidCredentials: string;
    emailNotConfirmed: string;
    alreadyRegistered: string;
    weakPassword: string;
    invalidEmail: string;
    rateLimited: string;
    expiredLink: string;
    generic: string;
  };
}

export const authCopy: Record<Language, AuthCopy> = {
  ar: {
    signInTitle: "تسجيل الدخول",
    signInDescription: "مرحباً بعودتك — سجّل الدخول للمتابعة إلى حسابك.",
    signUpTitle: "إنشاء حساب",
    signUpDescription: "ابدأ رحلتك مع TEAMMATE AI — الخطوة الأولى مجانية.",
    email: "البريد الإلكتروني",
    emailPlaceholder: "name@example.com",
    password: "كلمة المرور",
    passwordPlaceholder: "٦ أحرف على الأقل",
    passwordHint: "٦ أحرف على الأقل",
    submitSignIn: "تسجيل الدخول",
    submitSignUp: "إنشاء حساب",
    google: "المتابعة عبر Google",
    or: "أو",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    switchToSignUp: "إنشاء حساب",
    switchToSignIn: "تسجيل الدخول",
    confirmNoticeTitle: "تحقّق من بريدك",
    confirmNoticeText: "أرسلنا رابط تأكيد إلى بريدك — افتح الرابط لتفعيل حسابك ثم سجّل الدخول.",
    forgotPassword: "نسيت كلمة المرور؟",
    forgotTitle: "إعادة تعيين كلمة المرور",
    forgotDescription: "أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة.",
    forgotSubmit: "إرسال رابط التعيين",
    forgotSentTitle: "تحقّق من بريدك",
    forgotSentText: "أرسلنا رابط إعادة التعيين إلى بريدك — افتح الرابط لاختيار كلمة مرور جديدة.",
    updatePasswordTitle: "تعيين كلمة مرور جديدة",
    updatePasswordDescription: "اختر كلمة مرور جديدة لحسابك، ثم سجّل الدخول بها.",
    newPassword: "كلمة المرور الجديدة",
    newPasswordPlaceholder: "٦ أحرف على الأقل",
    updateSubmit: "حفظ كلمة المرور",
    updateSuccess: "تم تحديث كلمة المرور بنجاح — يمكنك تسجيل الدخول الآن.",
    backToSignIn: "العودة إلى تسجيل الدخول",
    signOut: "تسجيل الخروج",
    notConfigured: "خدمة الحساب غير مهيأة بعد — أضف بيانات Supabase لتفعيل التسجيل والدخول.",
    errors: {
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      emailNotConfirmed: "لم يتم تأكيد البريد الإلكتروني بعد — تحقق من صندوق بريدك.",
      alreadyRegistered: "هذا البريد مسجّل بالفعل — جرّب تسجيل الدخول.",
      weakPassword: "كلمة المرور ضعيفة — استخدم ٦ أحرف على الأقل.",
      invalidEmail: "صيغة البريد الإلكتروني غير صحيحة.",
      rateLimited: "محاولات كثيرة في وقت قصير — انتظر قليلاً ثم أعد المحاولة.",
      expiredLink: "انتهت صلاحية الرابط — اطلب رابطاً جديداً.",
      generic: "حدث خطأ — تحقق من اتصالك وأعد المحاولة.",
    },
  },
  en: {
    signInTitle: "Log in",
    signInDescription: "Welcome back — log in to continue to your account.",
    signUpTitle: "Create account",
    signUpDescription: "Start your journey with TEAMMATE AI — the first step is free.",
    email: "Email",
    emailPlaceholder: "name@example.com",
    password: "Password",
    passwordPlaceholder: "At least 6 characters",
    passwordHint: "At least 6 characters",
    submitSignIn: "Log in",
    submitSignUp: "Create account",
    google: "Continue with Google",
    or: "or",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    switchToSignUp: "Sign up",
    switchToSignIn: "Log in",
    confirmNoticeTitle: "Check your email",
    confirmNoticeText:
      "We sent a confirmation link to your address — open it to activate your account, then log in.",
    forgotPassword: "Forgot password?",
    forgotTitle: "Reset your password",
    forgotDescription:
      "Enter your email and we'll send you a secure link to choose a new password.",
    forgotSubmit: "Send reset link",
    forgotSentTitle: "Check your email",
    forgotSentText:
      "We sent a password reset link to your address — open it to choose a new password.",
    updatePasswordTitle: "Choose a new password",
    updatePasswordDescription: "Pick a new password for your account, then log in with it.",
    newPassword: "New password",
    newPasswordPlaceholder: "At least 6 characters",
    updateSubmit: "Save password",
    updateSuccess: "Your password has been updated — you can log in now.",
    backToSignIn: "Back to log in",
    signOut: "Log out",
    notConfigured:
      "The account service isn't configured yet — add the Supabase credentials to enable sign-up and log-in.",
    errors: {
      invalidCredentials: "Incorrect email or password.",
      emailNotConfirmed: "Email not confirmed yet — check your inbox.",
      alreadyRegistered: "This email is already registered — try logging in.",
      weakPassword: "Password is too weak — use at least 6 characters.",
      invalidEmail: "That email address doesn't look valid.",
      rateLimited: "Too many attempts — wait a moment and try again.",
      expiredLink: "This link has expired — request a new one.",
      generic: "Something went wrong — check your connection and try again.",
    },
  },
};

/** Map a normalized auth error code to a localized message. */
export function authErrorMessage(code: string, copy: AuthCopy): string {
  switch (code) {
    case "invalid_credentials":
      return copy.errors.invalidCredentials;
    case "email_not_confirmed":
      return copy.errors.emailNotConfirmed;
    case "user_already_exists":
      return copy.errors.alreadyRegistered;
    case "weak_password":
      return copy.errors.weakPassword;
    case "validation_failed":
    case "invalid_email":
    case "email_address_invalid":
      return copy.errors.invalidEmail;
    case "over_rate_limit":
    case "rate_limit_exceeded":
      return copy.errors.rateLimited;
    case "otp_expired":
    case "flow_state_expired":
      return copy.errors.expiredLink;
    case "not_configured":
      return copy.notConfigured;
    default:
      return copy.errors.generic;
  }
}
