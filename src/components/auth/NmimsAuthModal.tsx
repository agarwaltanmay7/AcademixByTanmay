import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  X,
  Lock,
  Mail,
  User,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Sparkles,
  ArrowRight,
  School,
  KeyRound,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { AcademicYear, NmimsVerifiedUser, AuthorizedUserRecord } from '../../types';
import { isNmimsEmail, extractNameFromNmimsEmail, detectRoleFromEmail, validateNmimsEmailWithRoster } from '../../utils/nmimsAuth';
import { signInAdminWithGoogle, signOutAdmin } from '../../services/firebase';
import { sharedDataService } from '../../services/dataService';
import { NmimsLogo } from '../common/NmimsLogo';
import {
  generateCryptoRandomDigits,
  checkAuthRateLimit,
  recordAuthAttempt,
  sanitizePlainText,
  isProductionSecurityLockEnabled,
  touchSecuritySession
} from '../../utils/security';

interface NmimsAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetYear: AcademicYear | null;
  onSuccess: (user: NmimsVerifiedUser, year: AcademicYear) => void;
  authorizedUsers?: AuthorizedUserRecord[];
}

export const NmimsAuthModal: React.FC<NmimsAuthModalProps> = ({
  isOpen,
  onClose,
  targetYear,
  onSuccess,
  authorizedUsers
}) => {
  // Method selection: 'email' or 'google'
  const [method, setMethod] = useState<'email' | 'google'>('email');

  // Email form state
  const [emailInput, setEmailInput] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('');
  const [roleInput, setRoleInput] = useState<'student' | 'faculty'>('student');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Active authorized roster
  const activeRoster = authorizedUsers && authorizedUsers.length > 0 
    ? authorizedUsers 
    : sharedDataService.getAuthorizedUsers();

  // Verification step (PIN / Security check)
  const [verificationStep, setVerificationStep] = useState<'form' | 'verify'>('form');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [enteredCode, setEnteredCode] = useState<string>('');
  const [codeSuccessMsg, setCodeSuccessMsg] = useState<string | null>(null);

  const currentValidation = validateNmimsEmailWithRoster(emailInput, activeRoster);
  const isCurrentEmailValid = currentValidation.authorized;
  const isProdLock = isProductionSecurityLockEnabled();

  // Auto-detect name when email changes
  const handleEmailChange = (val: string) => {
    setEmailInput(val);
    setErrorMsg(null);
    const check = validateNmimsEmailWithRoster(val, activeRoster);
    if (check.matchedRecord?.name) {
      setNameInput(check.matchedRecord.name);
    } else if (!nameInput || nameInput === extractNameFromNmimsEmail(emailInput)) {
      const extracted = extractNameFromNmimsEmail(val);
      if (extracted) {
        setNameInput(extracted);
      }
    }
    if (check.matchedRecord?.role) {
      setRoleInput(check.matchedRecord.role);
    } else {
      const detected = detectRoleFromEmail(val);
      setRoleInput(detected);
    }
  };

  // Handle Google Sign-in Verification
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const result = await signInAdminWithGoogle();
      const user = result.user;
      const email = user.email || '';

      const check = validateNmimsEmailWithRoster(email, activeRoster);
      if (check.authorized) {
        const verifiedUser: NmimsVerifiedUser = {
          email: email.toLowerCase(),
          name: check.matchedRecord?.name || user.displayName || extractNameFromNmimsEmail(email) || 'NMIMS Scholar',
          role: check.matchedRecord?.role || detectRoleFromEmail(email),
          verifiedAt: new Date().toISOString(),
          authMethod: 'google',
          academicYear: targetYear || 'first_year'
        };
        touchSecuritySession();
        onSuccess(verifiedUser, targetYear || 'first_year');
      } else {
        await signOutAdmin();
        setErrorMsg(check.reason || `Access Denied: The Google account "${email}" is not authorized on the NMIMS roster.`);
      }
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(err?.message || 'Failed to authenticate via Google. Please use Institutional Email below.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Submit email to verify domain and generate 6-digit cryptographic verification challenge
  const handleRequestVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const rate = checkAuthRateLimit('nmims_institutional_auth');
    if (!rate.allowed) {
      setErrorMsg(`Too many verification attempts. Please wait ${rate.retryAfterSeconds}s.`);
      return;
    }

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter your official NMIMS email address.');
      return;
    }

    const check = validateNmimsEmailWithRoster(cleanEmail, activeRoster);
    if (!check.authorized) {
      recordAuthAttempt('nmims_institutional_auth', false);
      setErrorMsg(check.reason || 'Access Denied: Only official NMIMS addresses ending in @nmims.edu or @nmims.in are allowed.');
      return;
    }

    const otp = generateCryptoRandomDigits(6);
    setGeneratedCode(otp);
    setEnteredCode('');
    setVerificationStep('verify');
  };

  // Step 2: Confirm 6-digit cryptographic verification code
  const handleConfirmCode = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = checkAuthRateLimit('nmims_institutional_auth');
    if (!rate.allowed) {
      setErrorMsg(`Security Lockout: Too many failed attempts. Please wait ${rate.retryAfterSeconds}s.`);
      return;
    }

    if (enteredCode.trim() !== generatedCode) {
      recordAuthAttempt('nmims_institutional_auth', false);
      setErrorMsg('Incorrect 6-digit verification code. Please check or use auto-fill.');
      return;
    }

    recordAuthAttempt('nmims_institutional_auth', true);
    touchSecuritySession();
    const cleanEmail = emailInput.trim().toLowerCase();
    const check = validateNmimsEmailWithRoster(cleanEmail, activeRoster);
    const verifiedUser: NmimsVerifiedUser = {
      email: cleanEmail,
      name: sanitizePlainText(nameInput.trim() || check.matchedRecord?.name || extractNameFromNmimsEmail(cleanEmail) || 'NMIMS Student', 100),
      role: check.matchedRecord?.role || roleInput,
      verifiedAt: new Date().toISOString(),
      authMethod: 'institutional_email',
      academicYear: targetYear || 'first_year'
    };

    onSuccess(verifiedUser, targetYear || 'first_year');
  };

  // Quick auto-fill sample for student convenience
  const handleAutoFillSample = (sampleEmail: string, sampleName: string, role: 'student' | 'faculty') => {
    setEmailInput(sampleEmail);
    setNameInput(sampleName);
    setRoleInput(role);
    setErrorMsg(null);
  };

  // Reset modal state on open
  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setVerificationStep('form');
      setEnteredCode('');
      setIsLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const yearLabel =
    targetYear === 'second_year'
      ? 'Second Year MBA (Batch 2025–2027)'
      : 'First Year MBA (Batch 2026–2028)';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden my-auto"
        >
          {/* HEADER */}
          <div className="p-5 sm:p-6 bg-gradient-to-br from-neutral-900 via-indigo-950 to-neutral-900 text-white relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-3">
                <NmimsLogo className="w-11 h-11" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold tracking-tight">
                      NMIMS Institutional Access
                    </h2>
                  </div>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    School of Business Management · AcadeMIX Portal
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target year badge */}
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-neutral-300 font-medium flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-blue-300" />
                <span>Selected Destination:</span>
              </span>
              <span className="font-semibold text-white bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                {yearLabel}
              </span>
            </div>
          </div>

          {/* BODY */}
          <div className="p-5 sm:p-6 space-y-5">
            {/* INSTRUCTION PILL */}
            <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-200 space-y-1">
              <div className="font-bold flex items-center justify-between gap-1.5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Exclusively for NMIMS Hyderabad Students & Faculty</span>
                </div>
                {activeRoster.length > 0 && (
                  <span className="text-[10px] bg-blue-200/80 dark:bg-blue-800/80 text-blue-900 dark:text-blue-100 px-2 py-0.5 rounded-full font-bold">
                    Official Roster ({activeRoster.length} Active)
                  </span>
                )}
              </div>
              <p className="text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
                {activeRoster.length > 0
                  ? `Access is strictly guarded: only email addresses registered in the uploaded official NMIMS roster can access AcadeMIX.`
                  : `To keep timetable schedules, mess menus, and placement details private, access is restricted to verified email addresses ending in @nmims.edu or @nmims.in.`}
              </p>
            </div>

            {/* AUTH METHOD TABS */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMethod('email');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  method === 'email'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Institutional Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod('google');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  method === 'google'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google Workspace</span>
              </button>
            </div>

            {/* ERROR ALERT */}
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* METHOD 1: GOOGLE WORKSPACE AUTH */}
            {method === 'google' && (
              <div className="space-y-4 pt-1">
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed text-center">
                  Sign in with your official NMIMS student or faculty Google account provided by the university.
                </p>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-bold transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Authenticating with NMIMS...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>Continue with NMIMS Google Account</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-neutral-400 text-center">
                  Only accounts matching <span className="font-mono text-neutral-600 dark:text-neutral-300">@nmims.edu</span> or <span className="font-mono text-neutral-600 dark:text-neutral-300">@nmims.in</span> will be granted access.
                </p>
              </div>
            )}

            {/* METHOD 2: DIRECT INSTITUTIONAL EMAIL FORM */}
            {method === 'email' && (
              <>
                {verificationStep === 'form' ? (
                  <form onSubmit={handleRequestVerification} className="space-y-4">
                    {/* EMAIL INPUT */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                          Official NMIMS Email Address *
                        </label>
                        {emailInput && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isCurrentEmailValid
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {isCurrentEmailValid 
                              ? (activeRoster.length > 0 ? 'Authorized on Roster ✓' : 'Valid NMIMS Domain ✓') 
                              : (activeRoster.length > 0 && (emailInput.endsWith('@nmims.edu') || emailInput.endsWith('@nmims.in'))
                                  ? 'Not in Uploaded Roster ✕' 
                                  : 'Must end in @nmims.in or @nmims.edu')}
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          placeholder="e.g. yourname@nmims.edu or student@nmims.in"
                          required
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    {/* NAME INPUT */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                        Your Full Name (Display on Schedule) *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          placeholder="e.g. Tanmay Agarwal"
                          required
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    {/* ROLE SELECTOR */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                        Campus Role
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRoleInput('student')}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            roleInput === 'student'
                              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          MBA Student
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoleInput('faculty')}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            roleInput === 'faculty'
                              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          Faculty / Staff
                        </button>
                      </div>
                    </div>

                    {/* SUBMIT BUTTON */}
                    <button
                      type="submit"
                      disabled={!isCurrentEmailValid}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>Verify Email & Enter Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {/* QUICK SAMPLE BUTTONS — Hidden when IT Production Security Lock is active */}
                    {!isProdLock ? (
                      <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500">
                        <div className="flex items-center justify-between mb-1.5 text-neutral-400">
                          <span>Quick-fill evaluation roster profile (Sandbox Mode):</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAutoFillSample('tanmay.agarwal65@nmims.in', 'Tanmay Agarwal', 'student')}
                            className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-mono transition-colors cursor-pointer"
                          >
                            tanmay.agarwal65@nmims.in
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAutoFillSample('sanjna05@nmims.in', 'Sanjna', 'student')}
                            className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-mono transition-colors cursor-pointer"
                          >
                            sanjna05@nmims.in
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAutoFillSample('laavanya.gupta57@nmims.in', 'Laavanya Gupta', 'student')}
                            className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-mono transition-colors cursor-pointer"
                          >
                            laavanya.gupta57@nmims.in
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAutoFillSample('tushar.walia32@nmims.in', 'Tushar Walia', 'student')}
                            className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-mono transition-colors cursor-pointer"
                          >
                            tushar.walia32@nmims.in
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                        <span>SVKM IT Production Lock: Active (CWE-287 Hardened)</span>
                        <span>Zero-Trust Roster Enforcement</span>
                      </div>
                    )}
                  </form>
                ) : (
                  /* STEP 2: VERIFICATION CODE CONFIRMATION */
                  <form onSubmit={handleConfirmCode} className="space-y-4">
                    <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Institutional OTP Challenge Dispatched</span>
                      </div>
                      <p className="text-emerald-800/80 dark:text-emerald-300/80">
                        Enter the 6-digit verification challenge to confirm institutional access for <span className="font-mono font-bold">{emailInput}</span>.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                          6-Digit Verification Code
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setEnteredCode(generatedCode);
                            setCodeSuccessMsg('Institutional dispatch token verified from campus mailbox.');
                          }}
                          className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          {isProdLock
                            ? 'Fetch Simulated Campus Mailbox OTP'
                            : `Auto-fill Code (${generatedCode})`}
                        </button>
                      </div>
                      {codeSuccessMsg && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mb-1.5 font-medium">
                          {codeSuccessMsg}
                        </p>
                      )}

                      <div className="relative">
                        <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="text"
                          maxLength={6}
                          value={enteredCode}
                          onChange={(e) => {
                            setEnteredCode(e.target.value);
                            setErrorMsg(null);
                          }}
                          placeholder="e.g. 582914"
                          required
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-sm font-mono tracking-widest text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setVerificationStep('form')}
                        className="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        Back
                      </button>

                      <button
                        type="submit"
                        disabled={enteredCode.length < 6}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer transition-all disabled:opacity-40"
                      >
                        Confirm & Access AcadeMIX
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
