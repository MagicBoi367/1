import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Languages,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { SubjectId, UserAccount, UserRole } from '../types/exam';
import {
  confirmPasswordReset,
  loginWithCredentials,
  quickLoginDemoAccount,
  registerAccount,
  requestPasswordResetCode,
  setCurrentSessionUserId,
  type PasswordResetChallenge,
} from '../utils/authStore';
import { useLanguage } from '../utils/i18n';
import { useSubjects } from '../utils/subjectStore';
import { SubjectSearchSelect } from './SubjectSearchSelect';

export const NTPEXION_LOGO_PATH = '/assets/aistudio/logo_dcbecf4a.png';

interface IntroLandingPageProps {
  embedded?: boolean;
  currentUser: UserAccount | null;
  role: UserRole;
  isDark: boolean;
  onToggleTheme: () => void;
  initialAuthMode?: 'login' | 'register';
  allowSelfRegistration?: boolean;
  stats: {
    examsCount: number;
    questionsCount: number;
    classesCount: number;
    submissionsCount: number;
  };
  onAuthenticated?: (user: UserAccount) => void;
  onLogout?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onEnterWorkspace: (preferredRole?: UserRole) => void;
}

const DEMO_ACCOUNTS: Array<{
  role: UserRole;
  email?: string;
  labelVi: string;
  labelEn: string;
  metaVi: string;
  metaEn: string;
}> = [
  {
    role: 'student',
    email: 'hocsinh@kythi2025.edu.vn',
    labelVi: 'Học sinh 1 · Nguyễn Minh Anh',
    labelEn: 'Student 1 · Nguyen Minh Anh',
    metaVi: 'HV0001 · SBD 0102588',
    metaEn: 'HV0001 · ID 0102588',
  },
  {
    role: 'student',
    email: 'hs.nam@kythi2025.edu.vn',
    labelVi: 'Học sinh 2 · Lê Hoàng Nam',
    labelEn: 'Student 2 · Le Hoang Nam',
    metaVi: 'HV0002 · SBD 0102601',
    metaEn: 'HV0002 · ID 0102601',
  },
  {
    role: 'student',
    email: 'hs.linh@kythi2025.edu.vn',
    labelVi: 'Học sinh 3 · Phạm Thảo Linh',
    labelEn: 'Student 3 · Pham Thao Linh',
    metaVi: 'HV0003 · SBD 0102602',
    metaEn: 'HV0003 · ID 0102602',
  },
  {
    role: 'student',
    email: 'hs.khang@kythi2025.edu.vn',
    labelVi: 'Học sinh 4 · Võ Minh Khang',
    labelEn: 'Student 4 · Vo Minh Khang',
    metaVi: 'HV0004 · SBD 0102603',
    metaEn: 'HV0004 · ID 0102603',
  },
  {
    role: 'teacher',
    email: 'giaovien@kythi2025.edu.vn',
    labelVi: 'Giáo viên 1 · ThS. Trần Quốc Bảo',
    labelEn: 'Teacher 1 · MSc. Tran Quoc Bao',
    metaVi: 'GV0001 · Dữ liệu mẫu',
    metaEn: 'GV0001 · Sample data',
  },
  {
    role: 'teacher',
    email: 'gv.hai@kythi2025.edu.vn',
    labelVi: 'Giáo viên 2 · Cô Nguyễn Thị Hải',
    labelEn: 'Teacher 2 · Ms. Nguyen Thi Hai',
    metaVi: 'GV0002 · Tách quyền',
    metaEn: 'GV0002 · Isolated view',
  },
  {
    role: 'admin',
    labelVi: 'Quản trị viên · Admin hệ thống',
    labelEn: 'Administrator · System Admin',
    metaVi: 'AD0001 · Toàn quyền',
    metaEn: 'AD0001 · Full access',
  },
];

export function IntroLandingPage({
  embedded = false,
  currentUser,
  role: _role,
  isDark,
  onToggleTheme,
  initialAuthMode = 'login',
  allowSelfRegistration = true,
  stats: _stats,
  onAuthenticated,
  onLogout,
  onOpenAuth,
  onEnterWorkspace,
}: IntroLandingPageProps) {
  useSubjects();
  const { language, setLanguage, tx } = useLanguage();
  const isEn = language === 'en';

  const [logoFailed, setLogoFailed] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>(
    initialAuthMode === 'register' && allowSelfRegistration ? 'register' : 'login',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [showAllDemoAccounts, setShowAllDemoAccounts] = useState(false);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetChallenge, setResetChallenge] = useState<PasswordResetChallenge | null>(null);
  const [resetOtpInput, setResetOtpInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPw, setShowResetPw] = useState(false);

  // Register form state
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [regSbd, setRegSbd] = useState('');
  const [regClass, setRegClass] = useState('12A1');
  const [regSchool, setRegSchool] = useState('THPT Chuyên Chu Văn An');
  const [regSubject, setRegSubject] = useState<SubjectId>('');

  const authPanelRef = useRef<HTMLDivElement | null>(null);
  const loginInputRef = useRef<HTMLInputElement | null>(null);
  const registerInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAuthMode(
      initialAuthMode === 'register' && allowSelfRegistration ? 'register' : 'login',
    );
  }, [initialAuthMode, allowSelfRegistration]);

  const focusAuthPanel = (targetMode: 'login' | 'register' = 'login') => {
    if (currentUser) {
      onEnterWorkspace(currentUser.role);
      return;
    }
    if (embedded && onOpenAuth) {
      onOpenAuth(targetMode);
      return;
    }
    const resolved =
      targetMode === 'register' && allowSelfRegistration ? 'register' : 'login';
    setAuthMode(resolved);
    setError(null);
    setSuccessNote(null);
    authPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      if (resolved === 'register') {
        registerInputRef.current?.focus();
      } else {
        loginInputRef.current?.focus();
      }
    }, 220);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);
    setLoading(true);
    try {
      const result = await loginWithCredentials(loginIdentifier, loginPassword);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAuthenticated?.(result.user);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);

    if (regPassword !== regConfirmPassword) {
      setError(
        tx(
          'Mật khẩu xác nhận không khớp. Vui lòng nhập lại.',
          'Password confirmation does not match. Please try again.',
        ),
      );
      return;
    }
    if (regRole === 'teacher' && !regSubject.trim()) {
      setError(
        tx(
          'Vui lòng tìm kiếm và chọn Môn phụ trách chính.',
          'Please search and select your primary teaching subject.',
        ),
      );
      return;
    }

    const safeRole: UserRole = regRole === 'teacher' ? 'teacher' : 'student';

    setLoading(true);
    try {
      const result = await registerAccount({
        email: regEmail,
        password: regPassword,
        fullName: regFullName,
        role: safeRole,
        studentSbd: safeRole === 'student' ? regSbd : undefined,
        studentClass: safeRole === 'student' ? regClass : undefined,
        schoolName: safeRole === 'teacher' ? regSchool : undefined,
        subject: safeRole === 'teacher' ? regSubject : undefined,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setCurrentSessionUserId(result.user.id);
      onAuthenticated?.(result.user);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoRole: UserRole, email?: string) => {
    setError(null);
    setSuccessNote(null);
    setLoading(true);
    try {
      const user = await quickLoginDemoAccount(demoRole, email);
      onAuthenticated?.(user);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForgot = () => {
    setError(null);
    setSuccessNote(null);
    setForgotIdentifier(loginIdentifier);
    setResetChallenge(null);
    setResetOtpInput('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setAuthMode('forgot');
  };

  const handleRequestResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);
    setLoading(true);
    try {
      const res = await requestPasswordResetCode(forgotIdentifier);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResetChallenge(res.challenge);
      setResetOtpInput('');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);
    if (resetNewPassword !== resetConfirmPassword) {
      setError(
        tx(
          'Mật khẩu mới xác nhận không khớp. Vui lòng nhập lại.',
          'New password confirmation does not match. Please try again.',
        ),
      );
      return;
    }
    setLoading(true);
    try {
      const res = await confirmPasswordReset(
        forgotIdentifier,
        resetOtpInput,
        resetNewPassword,
      );
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setLoginIdentifier(res.user.email);
      setLoginPassword('');
      setResetChallenge(null);
      setAuthMode('login');
      setSuccessNote(
        tx(
          `Đã đặt lại mật khẩu thành công cho ${res.user.fullName} (${res.user.email}). Vui lòng đăng nhập bằng mật khẩu mới.`,
          `Password has been reset for ${res.user.fullName} (${res.user.email}). Please sign in with your new password.`,
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const showUnifiedAuthCard = !embedded && !currentUser;
  const primaryCtaLabel = currentUser
    ? tx('Vào không gian làm việc', 'Enter Workspace')
    : tx('Đăng nhập', 'Sign In');

  const roleBadgeLabel =
    currentUser?.role === 'admin'
      ? tx('Quản trị viên', 'Administrator')
      : currentUser?.role === 'teacher'
        ? tx('Giáo viên', 'Teacher')
        : tx('Học sinh', 'Student');

  return (
    <div
      className={
        embedded
          ? 'bg-slate-50 text-slate-900 dark:bg-[#040D22] dark:text-slate-100'
          : 'flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-[#040D22] dark:text-slate-100'
      }
    >
      {/* Standalone Top Bar (strict 3-zone contract when viewed before workspace) */}
      {!embedded && (
        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm dark:border-[#102558] dark:bg-[#061844]/95">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
            <a
              href="#top"
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]"
            >
              {!logoFailed && (
                <img
                  src={NTPEXION_LOGO_PATH}
                  alt="NTPEXION"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-9 w-auto rounded-md border border-slate-200/80 bg-white object-contain px-1 py-0.5"
                />
              )}
              <span className="font-display text-lg font-extrabold tracking-tight text-[#061844] dark:text-white">
                NTPE<span className="text-[#0057FF] dark:text-[#00D4FF]">X</span>ION
              </span>
            </a>

            <p className="hidden whitespace-nowrap text-xs font-semibold tracking-wide text-slate-600 md:block dark:text-cyan-200/90">
              {isEn
                ? 'Innovation in Every Exam · Accuracy & Transparency in Every Assessment'
                : 'Innovation in Every Exam · Chuẩn xác & Minh bạch trong từng kỳ thi'}
            </p>

            <div className="flex shrink-0 items-center gap-2.5">
              <div
                role="group"
                aria-label={isEn ? 'Select display language' : 'Chọn ngôn ngữ hiển thị'}
                className="inline-flex h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#1B3A82] dark:bg-[#0B225B]"
              >
                <span className="inline-flex items-center pl-2 pr-1 text-slate-500 dark:text-slate-300">
                  <Languages className="h-3.5 w-3.5" />
                </span>
                <button
                  type="button"
                  onClick={() => setLanguage('vi')}
                  aria-pressed={language === 'vi'}
                  title="Tiếng Việt"
                  className={`h-7 cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors ${
                    language === 'vi'
                      ? 'bg-[#0057FF] text-white'
                      : 'text-slate-600 hover:text-[#061844] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  VI
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                  title="English"
                  className={`h-7 cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'bg-[#0057FF] text-white'
                      : 'text-slate-600 hover:text-[#061844] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  isDark
                    ? isEn
                      ? 'Switch to light theme'
                      : 'Chuyển sang giao diện sáng'
                    : isEn
                      ? 'Switch to dark theme'
                      : 'Chuyển sang giao diện tối'
                }
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#1B3A82] dark:bg-[#0B225B] dark:text-slate-200 dark:hover:bg-[#12307A]"
              >
                {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => focusAuthPanel('login')}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0057FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#061844] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF] dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{primaryCtaLabel}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <main
        id="top"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
      >
        {/* ================================================================= */}
        {/* UNIFIED HERO: Editorial Brand Proposition + Integrated Auth Card   */}
        {/* ================================================================= */}
        {showUnifiedAuthCard ? (
          <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left Column: Unified Brand Proposition & Official NTPEXION Showcase Card */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-6 dark:border-[#132B66] dark:bg-[#08173D]">
              <div className="flex flex-col justify-between gap-5 border-b border-slate-200 bg-gradient-to-br from-[#061844] via-[#0B2B78] to-[#0057FF] p-6 text-white sm:flex-row sm:items-center sm:px-9 sm:py-7 dark:border-[#132B66]">
                <div className="flex h-24 w-full shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white p-3 shadow-sm sm:h-24 sm:w-44">
                  {!logoFailed ? (
                    <img
                      src={NTPEXION_LOGO_PATH}
                      alt="Logo chính thức NTPEXION — Innovation in Every Exam"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoFailed(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <span className="font-display text-2xl font-extrabold tracking-tight text-[#061844]">
                        NTPE<span className="text-[#0057FF]">X</span>ION
                      </span>
                      <p className="mt-0.5 text-[11px] font-medium italic text-slate-600">
                        Innovation in Every Exam.
                      </p>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2 text-xs">
                  <div>
                    <p className="font-display text-base font-bold tracking-tight text-white">
                      NTPEXION
                    </p>
                    <p className="mt-0.5 text-cyan-200/95">Innovation in Every Exam</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#0057FF] dark:text-[#22D3EE]">
                    NTPEXION · Innovation in Every Exam
                  </p>
                  <h1
                    style={{ fontSize: 'clamp(2rem, 3.3vw, 2.95rem)', lineHeight: 1.12 }}
                    className="mt-3.5 font-display font-extrabold tracking-tight text-[#061844] [text-wrap:balance] dark:text-white"
                  >
                    {tx(
                      'Nền tảng Thi Trắc Nghiệm Trực Tuyến Chuẩn Xác & Hiện Đại',
                      'Accurate & Modern Online Assessment Platform',
                    )}
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                    <strong className="font-semibold text-[#061844] dark:text-white">
                      NTPEXION
                    </strong>{' '}
                    {tx(
                      'hỗ trợ toàn diện từ xây dựng ngân hàng câu hỏi, trộn mã đề tự động theo 3 dạng thức trắc nghiệm 2025, tổ chức lớp học riêng tư bằng mã 5 ký tự đến giám sát phòng thi thời gian thực và xuất bảng điểm chuẩn hành chính.',
                      'supports everything from question bank authoring, automatic exam shuffling across 3 question formats, private 5-character classroom management, real-time exam proctoring to standardized score sheets.',
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>{tx('Phổ thông Khối 1–12', 'K–12 Grades 1–12')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tx('Cao đẳng & Đại học', 'College & University')}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {tx('Chuẩn Thông tư 24/2024/TT-BGDĐT', '2025 Standardized Assessment')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Redesigned Integrated Login / Register / Recovery Card */}
            <div
              id="auth-panel"
              ref={authPanelRef}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6 dark:border-[#132B66] dark:bg-[#08173D]"
            >
              <div>
                {/* Auth Card Header & Segmented Switcher */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#0057FF] dark:text-[#22D3EE]">
                      {tx('Cổng truy cập tài khoản', 'Account Access Portal')}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#061844] dark:text-white">
                      {authMode === 'register'
                        ? tx('Tạo tài khoản mới', 'Create New Account')
                        : authMode === 'forgot'
                          ? tx('Khôi phục mật khẩu', 'Reset Password')
                          : tx('Đăng nhập hệ thống', 'Sign In to NTPEXION')}
                    </h2>
                  </div>

                  {authMode !== 'forgot' && (
                    <div
                      role="tablist"
                      aria-label={tx('Chế độ xác thực', 'Authentication mode')}
                      className={`grid shrink-0 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#040D22] ${
                        allowSelfRegistration ? 'grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={authMode === 'login'}
                        onClick={() => {
                          setAuthMode('login');
                          setError(null);
                          setSuccessNote(null);
                        }}
                        className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          authMode === 'login'
                            ? 'bg-white text-[#061844] shadow-xs dark:bg-[#0B225B] dark:text-white'
                            : 'text-slate-600 hover:text-[#061844] dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {tx('Đăng nhập', 'Sign In')}
                      </button>
                      {allowSelfRegistration && (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={authMode === 'register'}
                          onClick={() => {
                            setAuthMode('register');
                            setError(null);
                            setSuccessNote(null);
                          }}
                          className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            authMode === 'register'
                              ? 'bg-white text-[#061844] shadow-xs dark:bg-[#0B225B] dark:text-white'
                              : 'text-slate-600 hover:text-[#061844] dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {tx('Đăng ký', 'Register')}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successNote && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{successNote}</span>
                  </div>
                )}

                {/* LOGIN FORM */}
                {authMode === 'login' && (
                  <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="landing-login-id"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {tx(
                          'Email, ID tài khoản hoặc Số báo danh (SBD)',
                          'Email, Account ID, or Exam Registration ID',
                        )}
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                        <input
                          ref={loginInputRef}
                          id="landing-login-id"
                          type="text"
                          required
                          value={loginIdentifier}
                          onChange={(e) => setLoginIdentifier(e.target.value)}
                          placeholder={tx(
                            'VD: hocsinh@kythi2025.edu.vn, HV0001 hoặc 0102588',
                            'e.g. hocsinh@kythi2025.edu.vn, HV0001 or 0102588',
                          )}
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none focus:ring-2 focus:ring-[#0057FF]/15 dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100 dark:focus:border-[#22D3EE]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="landing-login-pw"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {tx('Mật khẩu', 'Password')}
                        </label>
                        <button
                          type="button"
                          onClick={handleOpenForgot}
                          className="cursor-pointer text-xs font-semibold text-[#0057FF] hover:underline dark:text-[#22D3EE]"
                        >
                          {tx('Quên mật khẩu?', 'Forgot password?')}
                        </button>
                      </div>
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                        <input
                          id="landing-login-pw"
                          type={showLoginPw ? 'text' : 'password'}
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder={tx('Nhập mật khẩu tài khoản', 'Enter your password')}
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none focus:ring-2 focus:ring-[#0057FF]/15 dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100 dark:focus:border-[#22D3EE]"
                        />
                        <button
                          type="button"
                          aria-label={
                            showLoginPw
                              ? tx('Ẩn mật khẩu', 'Hide password')
                              : tx('Hiện mật khẩu', 'Show password')
                          }
                          onClick={() => setShowLoginPw((v) => !v)}
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
                        >
                          {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0057FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#061844] disabled:cursor-not-allowed disabled:bg-slate-400 dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
                    >
                      <span>
                        {loading
                          ? tx('Đang xác thực...', 'Signing in...')
                          : tx('Đăng nhập vào hệ thống', 'Sign In to System')}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {!allowSelfRegistration && (
                      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                        {tx(
                          'Tính năng tự đăng ký đang tạm khóa. Vui lòng liên hệ Quản trị viên hoặc Giáo viên để được cấp tài khoản.',
                          'Self-registration is currently disabled. Please contact an Administrator or Teacher for an account.',
                        )}
                      </p>
                    )}
                  </form>
                )}

                {/* REGISTER FORM */}
                {authMode === 'register' && (
                  <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
                    <div>
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {tx('Chọn loại tài khoản muốn tạo', 'Select account type')}
                      </span>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setRegRole('student')}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                            regRole === 'student'
                              ? 'border-[#0057FF] bg-blue-50/70 dark:border-[#22D3EE] dark:bg-[#0B225B]'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#2B52AD]'
                          }`}
                        >
                          <GraduationCap
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              regRole === 'student'
                                ? 'text-[#0057FF] dark:text-[#22D3EE]'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                          <div>
                            <p className="text-xs font-bold text-[#061844] dark:text-white">
                              {tx('Học sinh', 'Student')}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {tx('Cấp ID HVxxxx', 'Assigns HVxxxx ID')}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRegRole('teacher')}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                            regRole === 'teacher'
                              ? 'border-[#0057FF] bg-blue-50/70 dark:border-[#22D3EE] dark:bg-[#0B225B]'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#2B52AD]'
                          }`}
                        >
                          <ShieldCheck
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              regRole === 'teacher'
                                ? 'text-[#0057FF] dark:text-[#22D3EE]'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                          <div>
                            <p className="text-xs font-bold text-[#061844] dark:text-white">
                              {tx('Giáo viên', 'Teacher')}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {tx('Cấp ID GVxxxx', 'Assigns GVxxxx ID')}
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="landing-reg-fullname"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {tx('Họ và tên', 'Full name')}
                        </label>
                        <div className="relative mt-1.5">
                          <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                          <input
                            ref={registerInputRef}
                            id="landing-reg-fullname"
                            type="text"
                            required
                            value={regFullName}
                            onChange={(e) => setRegFullName(e.target.value)}
                            placeholder={
                              regRole === 'student'
                                ? tx('VD: Lê Hoàng Nam', 'e.g. Le Hoang Nam')
                                : tx('VD: Cô Nguyễn Thu Hà', 'e.g. Ms. Nguyen Thu Ha')
                            }
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="landing-reg-email"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {tx('Email đăng nhập', 'Email address')}
                        </label>
                        <div className="relative mt-1.5">
                          <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                          <input
                            id="landing-reg-email"
                            type="email"
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="name@school.edu.vn"
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                          />
                        </div>
                      </div>

                      {regRole === 'student' ? (
                        <>
                          <div>
                            <label
                              htmlFor="landing-reg-sbd"
                              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tx('Số báo danh (tùy chọn)', 'Student ID (optional)')}
                            </label>
                            <input
                              id="landing-reg-sbd"
                              type="text"
                              value={regSbd}
                              onChange={(e) => setRegSbd(e.target.value.toUpperCase())}
                              placeholder={tx('VD: 0102699', 'e.g. 0102699')}
                              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 uppercase tabular-nums focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="landing-reg-class"
                              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tx('Lớp / Khối', 'Class / Grade')}
                            </label>
                            <input
                              id="landing-reg-class"
                              type="text"
                              required
                              value={regClass}
                              onChange={(e) => setRegClass(e.target.value.toUpperCase())}
                              placeholder={tx('VD: 12A1', 'e.g. 12A1')}
                              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 uppercase focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label
                              htmlFor="landing-reg-school"
                              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tx('Trường / Đơn vị công tác', 'School / Institution')}
                            </label>
                            <input
                              id="landing-reg-school"
                              type="text"
                              required
                              value={regSchool}
                              onChange={(e) => setRegSchool(e.target.value)}
                              placeholder={tx('VD: THPT Chuyên Hà Nội', 'e.g. Hanoi High School')}
                              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                              {tx('Môn phụ trách chính', 'Primary subject')}
                            </label>
                            <SubjectSearchSelect
                              value={regSubject}
                              onChange={(val) => {
                                setRegSubject(val);
                                if (error) setError(null);
                              }}
                              placeholder={tx('Tìm tên môn phụ trách...', 'Search subject...')}
                              ariaLabel={tx(
                                'Tìm kiếm và chọn môn phụ trách chính',
                                'Search and select primary teaching subject',
                              )}
                              className="mt-1.5"
                            />
                          </div>
                        </>
                      )}

                      <div>
                        <label
                          htmlFor="landing-reg-pw"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {tx('Mật khẩu (tối thiểu 6 ký tự)', 'Password (min. 6 characters)')}
                        </label>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                          <input
                            id="landing-reg-pw"
                            type={showRegPw ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••"
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                          />
                          <button
                            type="button"
                            aria-label={
                              showRegPw
                                ? tx('Ẩn mật khẩu', 'Hide password')
                                : tx('Hiện mật khẩu', 'Show password')
                            }
                            onClick={() => setShowRegPw((v) => !v)}
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
                          >
                            {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="landing-reg-pw2"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {tx('Xác nhận mật khẩu', 'Confirm password')}
                        </label>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                          <input
                            id="landing-reg-pw2"
                            type={showRegPw ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="••••••"
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0057FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#061844] disabled:cursor-not-allowed disabled:bg-slate-400 dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>
                        {loading
                          ? tx('Đang tạo tài khoản...', 'Creating account...')
                          : regRole === 'student'
                            ? tx('Đăng ký tài khoản Học sinh', 'Register Student Account')
                            : tx('Đăng ký tài khoản Giáo viên', 'Register Teacher Account')}
                      </span>
                    </button>
                  </form>
                )}

                {/* FORGOT PASSWORD FORM */}
                {authMode === 'forgot' && (
                  <div className="mt-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#132B66]">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tx(
                          'Xác minh tài khoản Học sinh hoặc Giáo viên để đặt lại mật khẩu mới',
                          'Verify your Student or Teacher account to set a new password',
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setError(null);
                        }}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#1B3A82] dark:text-slate-200 dark:hover:bg-[#0B225B]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{tx('Đăng nhập', 'Sign In')}</span>
                      </button>
                    </div>

                    {!resetChallenge ? (
                      <form onSubmit={handleRequestResetOtp} className="space-y-4">
                        <div>
                          <label
                            htmlFor="landing-forgot-id"
                            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {tx(
                              'Email, ID tài khoản hoặc Số báo danh đã đăng ký',
                              'Registered Email, Account ID, or Student ID',
                            )}
                          </label>
                          <div className="relative mt-1.5">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                            <input
                              id="landing-forgot-id"
                              type="text"
                              required
                              value={forgotIdentifier}
                              onChange={(e) => setForgotIdentifier(e.target.value)}
                              placeholder={tx(
                                'VD: hocsinh@kythi2025.edu.vn, HV0001 hoặc 0102588',
                                'e.g. hocsinh@kythi2025.edu.vn, HV0001 or 0102588',
                              )}
                              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0057FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#061844] disabled:bg-slate-400 dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
                        >
                          <KeyRound className="h-4 w-4" />
                          <span>
                            {loading
                              ? tx('Đang kiểm tra...', 'Checking...')
                              : tx('Nhận mã xác nhận 6 số', 'Get 6-digit Verification Code')}
                          </span>
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleConfirmResetPassword} className="space-y-4">
                        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs dark:border-[#1B3A82] dark:bg-[#0B225B]/60">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-bold text-[#061844] dark:text-white">
                                {resetChallenge.fullName} (
                                {resetChallenge.role === 'admin'
                                  ? tx('Quản trị viên', 'Administrator')
                                  : resetChallenge.role === 'teacher'
                                    ? tx('Giáo viên', 'Teacher')
                                    : tx('Học sinh', 'Student')}
                                )
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                                {tx('Email khôi phục:', 'Recovery email:')} {resetChallenge.maskedEmail}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setResetChallenge(null);
                                setError(null);
                              }}
                              className="cursor-pointer font-semibold text-[#0057FF] hover:underline dark:text-[#22D3EE]"
                            >
                              {tx('Đổi tài khoản', 'Switch account')}
                            </button>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-blue-200/80 pt-2.5 dark:border-[#1B3A82]">
                            <span className="text-slate-700 dark:text-slate-300">
                              {tx('Mã xác nhận cục bộ (5 phút):', 'Local verification code (5 min):')}{' '}
                              <strong className="font-mono text-sm tracking-widest text-[#0057FF] tabular-nums dark:text-[#22D3EE]">
                                {resetChallenge.otpCode}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => setResetOtpInput(resetChallenge.otpCode)}
                              className="cursor-pointer rounded-md border border-blue-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0057FF] hover:bg-blue-50 dark:border-[#2B52AD] dark:bg-[#040D22] dark:text-[#22D3EE] dark:hover:bg-[#0B225B]"
                            >
                              {tx('Điền nhanh mã', 'Autofill code')}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="landing-reset-otp"
                            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {tx('Nhập mã xác nhận 6 chữ số', 'Enter 6-digit verification code')}
                          </label>
                          <input
                            id="landing-reset-otp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            value={resetOtpInput}
                            onChange={(e) =>
                              setResetOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            placeholder={tx('Nhập 6 chữ số', 'Enter 6 digits')}
                            className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm tracking-widest text-slate-900 tabular-nums focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="landing-reset-pw"
                              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tx('Mật khẩu mới (≥ 6 ký tự)', 'New password (≥ 6 chars)')}
                            </label>
                            <div className="relative mt-1.5">
                              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                              <input
                                id="landing-reset-pw"
                                type={showResetPw ? 'text' : 'password'}
                                required
                                minLength={6}
                                value={resetNewPassword}
                                onChange={(e) => setResetNewPassword(e.target.value)}
                                placeholder="••••••"
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                              />
                              <button
                                type="button"
                                aria-label={
                                  showResetPw
                                    ? tx('Ẩn mật khẩu', 'Hide password')
                                    : tx('Hiện mật khẩu', 'Show password')
                                }
                                onClick={() => setShowResetPw((v) => !v)}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
                              >
                                {showResetPw ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="landing-reset-pw2"
                              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tx('Xác nhận mật khẩu mới', 'Confirm new password')}
                            </label>
                            <div className="relative mt-1.5">
                              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                              <input
                                id="landing-reset-pw2"
                                type={showResetPw ? 'text' : 'password'}
                                required
                                minLength={6}
                                value={resetConfirmPassword}
                                onChange={(e) => setResetConfirmPassword(e.target.value)}
                                placeholder="••••••"
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-100"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0057FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#061844] disabled:bg-slate-400 dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>
                            {loading
                              ? tx('Đang cập nhật...', 'Updating...')
                              : tx('Xác nhận đặt lại mật khẩu', 'Confirm Password Reset')}
                          </span>
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Compact Quick Demo Access Footer inside Auth Card */}
              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-[#132B66]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tx('Truy cập nhanh tài khoản mẫu', 'Quick demo access')}{' '}
                    <span className="font-mono font-normal text-slate-500 dark:text-slate-400">
                      ({tx('mật khẩu: 123456', 'password: 123456')})
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAllDemoAccounts((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0057FF] hover:underline dark:text-[#22D3EE]"
                  >
                    <span>
                      {showAllDemoAccounts
                        ? tx('Thu gọn', 'Collapse')
                        : tx(`Tất cả (${DEMO_ACCOUNTS.length})`, `All (${DEMO_ACCOUNTS.length})`)}
                    </span>
                    {showAllDemoAccounts ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {!showAllDemoAccounts ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleQuickDemo('student', 'hocsinh@kythi2025.edu.vn')}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-[#0057FF] hover:bg-blue-50/60 disabled:opacity-60 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#22D3EE] dark:hover:bg-[#0B225B]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#061844] dark:text-white">
                          {tx('Học sinh', 'Student')}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          HV0001
                        </p>
                      </div>
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#0057FF] dark:text-[#22D3EE]" />
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleQuickDemo('teacher', 'giaovien@kythi2025.edu.vn')}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-[#0057FF] hover:bg-blue-50/60 disabled:opacity-60 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#22D3EE] dark:hover:bg-[#0B225B]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#061844] dark:text-white">
                          {tx('Giáo viên', 'Teacher')}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          GV0001
                        </p>
                      </div>
                      <BookOpenCheck className="h-4 w-4 shrink-0 text-[#0891B2] dark:text-[#22D3EE]" />
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleQuickDemo('admin')}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-[#0057FF] hover:bg-blue-50/60 disabled:opacity-60 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#22D3EE] dark:hover:bg-[#0B225B]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#061844] dark:text-white">
                          {tx('Quản trị viên', 'Admin')}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          AD0001
                        </p>
                      </div>
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#0057FF] dark:text-[#22D3EE]" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.metaVi}
                        type="button"
                        disabled={loading}
                        onClick={() => void handleQuickDemo(acc.role, acc.email)}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-[#0057FF] hover:bg-blue-50/60 disabled:opacity-60 dark:border-[#1B3A82] dark:bg-[#040D22] dark:hover:border-[#22D3EE] dark:hover:bg-[#0B225B]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#061844] dark:text-white">
                            {isEn ? acc.labelEn : acc.labelVi}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                            {isEn ? acc.metaEn : acc.metaVi}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0057FF] dark:text-[#22D3EE]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          /* Signed-in OR Embedded Workspace Brand Hero */
          <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 lg:col-span-7 dark:border-[#132B66] dark:bg-[#08173D]">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#0057FF] dark:text-[#22D3EE]">
                  NTPEXION · Innovation in Every Exam
                </p>
                <h1
                  style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)', lineHeight: 1.12 }}
                  className="mt-4 max-w-2xl font-display font-extrabold tracking-tight text-[#061844] [text-wrap:balance] dark:text-white"
                >
                  {tx(
                    'Nền tảng Thi Trắc Nghiệm Trực Tuyến Chuẩn Xác & Hiện Đại',
                    'Accurate & Modern Online Assessment Platform',
                  )}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong className="font-semibold text-[#061844] dark:text-white">NTPEXION</strong>{' '}
                  {tx(
                    'hỗ trợ toàn diện từ khâu xây dựng ngân hàng câu hỏi, trộn mã đề tự động theo 3 dạng thức trắc nghiệm 2025, tổ chức lớp học riêng tư bằng mã 5 ký tự đến giám sát phòng thi thời gian thực và xuất bảng điểm chuẩn hành chính.',
                    'supports everything from question bank authoring, automatic exam shuffling across 3 question formats, private 5-character classroom management, real-time exam proctoring to standardized score sheets.',
                  )}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{tx('Phổ thông Khối 1–12', 'K–12 Grades 1–12')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tx('Cao đẳng & Đại học', 'College & University')}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {tx('Chuẩn Thông tư 24/2024/TT-BGDĐT', '2025 Standardized Assessment')}
                  </span>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(currentUser?.role ?? _role)}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#0057FF] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#061844] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF] dark:hover:bg-[#06B6D4] dark:hover:text-[#040D22]"
                >
                  <span>{tx('Vào trang làm việc', 'Enter Workspace')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {currentUser && !embedded && onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0057FF] hover:text-[#0057FF] dark:border-[#1B3A82] dark:bg-[#040D22] dark:text-slate-200 dark:hover:border-[#22D3EE] dark:hover:text-[#22D3EE]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{tx('Đổi tài khoản', 'Switch Account')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Brand Focal Card */}
            <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#061844] via-[#0B2B78] to-[#0057FF] p-7 text-white sm:p-8 lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-white p-6 shadow-lg">
                {!logoFailed ? (
                  <img
                    src={NTPEXION_LOGO_PATH}
                    alt="Logo chính thức NTPEXION — Innovation in Every Exam"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="mx-auto h-40 w-full object-contain sm:h-44"
                  />
                ) : (
                  <div className="flex h-40 flex-col items-center justify-center text-center">
                    <span className="font-display text-3xl font-extrabold tracking-tight text-[#061844]">
                      NTPE<span className="text-[#0057FF]">X</span>ION
                    </span>
                    <span className="mt-1 text-xs font-medium italic text-slate-600">
                      Innovation in Every Exam.
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-cyan-200/90">{tx('Thương hiệu', 'Brand')}</span>
                  <span className="font-display font-bold tracking-wide text-white">NTPEXION</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-cyan-200/90">{tx('Thông điệp', 'Tagline')}</span>
                  <span className="text-right font-medium text-white">
                    Innovation in Every Exam
                  </span>
                </div>
                {currentUser && (
                  <div className="flex items-start justify-between gap-4 border-t border-white/15 pt-3">
                    <span className="text-cyan-200/90">{tx('Đang đăng nhập', 'Signed in as')}</span>
                    <span className="text-right font-medium text-white">
                      {currentUser.fullName} · {roleBadgeLabel} ({currentUser.id})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* 3-STEP WORKFLOW + BOTTOM CONVERSION CTA                           */}
        {/* ================================================================= */}
        <section id="quy-trinh" className="mt-16 scroll-mt-24">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#132B66] dark:bg-[#08173D]">
              <p className="font-mono text-xs font-bold text-[#0057FF] tabular-nums dark:text-[#22D3EE]">
                {tx('Bước 01', 'Step 01')}
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-[#061844] dark:text-white">
                {tx('Đăng nhập hoặc Tạo tài khoản', 'Sign In or Register')}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tx(
                  'Chọn vai trò Học sinh hoặc Giáo viên để nhận không gian làm việc và bộ công cụ phù hợp ngay lập tức.',
                  'Choose Student or Teacher to immediately unlock your dedicated workspace and toolkit.',
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#132B66] dark:bg-[#08173D]">
              <p className="font-mono text-xs font-bold text-[#0057FF] tabular-nums dark:text-[#22D3EE]">
                {tx('Bước 02', 'Step 02')}
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-[#061844] dark:text-white">
                {tx('Kết nối Lớp học qua Mã 5 ký tự', 'Connect via 5-Char Class Code')}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tx(
                  'Giáo viên mở lớp và chia sẻ mã lớp; học sinh nhập mã để đồng bộ đề thi, tài liệu, bài tập và thời khóa biểu.',
                  'Teachers open classes and share the code; students enter it to sync exams, materials, assignments, and schedules.',
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#132B66] dark:bg-[#08173D]">
              <p className="font-mono text-xs font-bold text-[#0057FF] tabular-nums dark:text-[#22D3EE]">
                {tx('Bước 03', 'Step 03')}
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-[#061844] dark:text-white">
                {tx('Tổ chức thi & Phân tích kết quả', 'Run Exams & Analyze Results')}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tx(
                  'Thí sinh làm bài trong môi trường giám sát nghiêm túc; hệ thống tự động chấm điểm và xuất báo cáo ngay khi kết thúc.',
                  'Candidates complete exams in a monitored room; automated grading and score reports are generated upon submission.',
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#061844] via-[#0B2B78] to-[#0057FF] p-8 text-white sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wide text-cyan-300">
                NTPEXION · Innovation in Every Exam
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight [text-wrap:balance]">
                {tx(
                  'Sẵn sàng tổ chức kỳ thi trực tuyến đầu tiên của bạn',
                  'Ready to launch your first online assessment',
                )}
              </h2>
              <p className="mt-2 text-sm text-slate-200">
                {tx(
                  'Truy cập ngay hệ thống NTPEXION để tạo lớp học, soạn đề thi hoặc vào phòng thi trực tuyến.',
                  'Access NTPEXION now to create classes, author exams, or enter a live exam room.',
                )}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {!currentUser && allowSelfRegistration && (
                <button
                  type="button"
                  onClick={() => focusAuthPanel('register')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-cyan-300/60 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span>{tx('Đăng ký miễn phí', 'Register Free')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => focusAuthPanel('login')}
                className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#06B6D4] px-6 text-sm font-bold text-[#040D22] transition-colors hover:bg-[#22D3EE]"
              >
                <span>
                  {currentUser
                    ? tx('Mở không gian chính', 'Open Workspace')
                    : tx('Đăng nhập ngay', 'Sign In Now')}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {!embedded && (
        <footer className="mt-8 border-t border-slate-200 bg-white dark:border-[#102558] dark:bg-[#061844]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-300">
            <p className="font-medium">
              <strong className="font-bold text-[#061844] dark:text-white">NTPEXION</strong> ·
              Innovation in Every Exam ·{' '}
              {tx('Hệ thống Thi Trắc nghiệm Trực tuyến', 'Online Assessment Platform')}
            </p>
            <div className="flex items-center gap-4">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(currentUser.role)}
                  className="cursor-pointer font-semibold text-[#0057FF] hover:underline dark:text-[#22D3EE]"
                >
                  {tx('Vào không gian làm việc', 'Enter Workspace')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => focusAuthPanel('login')}
                    className="cursor-pointer font-semibold text-[#0057FF] hover:underline dark:text-[#22D3EE]"
                  >
                    {tx('Đăng nhập', 'Sign In')}
                  </button>
                  {allowSelfRegistration && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => focusAuthPanel('register')}
                        className="cursor-pointer font-semibold text-slate-700 hover:text-[#0057FF] dark:text-slate-200 dark:hover:text-[#22D3EE]"
                      >
                        {tx('Đăng ký tài khoản', 'Register Account')}
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
