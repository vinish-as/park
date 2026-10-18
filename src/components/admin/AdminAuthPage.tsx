import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Mail,
  User,
  KeyRound,
  Building,
  BadgeCheck,
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
  Phone,
  FileText,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Smartphone,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { AdminSignUpData, AdminRole, AdminApprovalStatus } from '../../types';

interface AdminAuthPageProps {
  onSwitchToDriver?: () => void;
}

export const AdminAuthPage: React.FC<AdminAuthPageProps> = ({ onSwitchToDriver }) => {
  const { loginAdmin, signupAdmin, adminUsers, approveAdminRequest } = useParking();

  const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorStatus, setErrorStatus] = useState<{
    type: 'pending' | 'rejected' | 'invalid' | null;
    message: string;
    adminName?: string;
    employeeId?: string;
    adminId?: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState<boolean>(false);
  const [submittedAdminName, setSubmittedAdminName] = useState('');

  // Register Form State (starts empty for manual typing)
  const [regData, setRegData] = useState<AdminSignUpData>({
    name: '',
    email: '',
    password: '',
    role: 'operator',
    department: '',
    employeeId: '',
    phone: '',
    reasonForAccess: '',
  });

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim()) {
      setErrorStatus({
        type: 'invalid',
        message: 'Please manually enter your official Admin Email / Employee ID and Password.',
      });
      return;
    }
    setErrorStatus(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const res = loginAdmin(emailInput.trim(), passwordInput);
      setIsSubmitting(false);

      if (!res.success) {
        if (res.status === 'pending') {
          setErrorStatus({
            type: 'pending',
            message: res.message,
            adminName: res.admin?.name,
            employeeId: res.admin?.employeeId,
            adminId: res.admin?.id,
          });
        } else if (res.status === 'rejected') {
          setErrorStatus({
            type: 'rejected',
            message: res.message,
            adminName: res.admin?.name,
            employeeId: res.admin?.employeeId,
          });
        } else {
          setErrorStatus({
            type: 'invalid',
            message: res.message,
          });
        }
      }
    }, 400);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regData.name || !regData.email || !regData.employeeId) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const res = signupAdmin(regData);
      setIsSubmitting(false);
      if (res.success) {
        setSubmittedAdminName(res.admin.name);
        setRegisteredSuccess(true);
      }
    }, 500);
  };

  const handleSimulateInstantApprove = (adminId: string) => {
    approveAdminRequest(adminId, 'Prof. K. R. Shetty (Director)');
    setErrorStatus(null);
    if (emailInput && passwordInput) {
      loginAdmin(emailInput, passwordInput);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Background Cyber Mesh Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#00E5FF]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#1D4E8F]/20 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-xl">
        {/* Main Card */}
        <div className="rounded-3xl bg-[#0B132B]/95 backdrop-blur-xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_25px_rgba(0,229,255,0.1)] overflow-hidden text-white">
          {/* Header Banner */}
          <div className="p-6 pb-5 bg-gradient-to-r from-[#070D18] via-[#0E1A38] to-[#070D18] border-b border-white/10 relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00E5FF] via-[#1D4E8F] to-[#0B132B] p-[1px] shadow-lg flex items-center justify-center">
                  <div className="w-full h-full rounded-2xl bg-[#070D18] flex items-center justify-center text-[#00E5FF]">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                      Admin Security Portal
                    </h2>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30">
                      RESTRICTED ACCESS
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Srinivas Institute of Technology · Valachil Campus Infrastructure
                  </p>
                </div>
              </div>

              {onSwitchToDriver && (
                <button
                  onClick={onSwitchToDriver}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Driver App</span>
                </button>
              )}
            </div>

            {/* Permission Protocol Notice */}
            <div className="mt-4 p-2.5 rounded-xl bg-[#00E5FF]/5 border border-[#00E5FF]/20 flex items-start gap-2 text-[11px] text-slate-300 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Security Protocol:</strong> All administrative accounts require explicit authorization in the central database by the Master Super Admin before access is granted.
              </span>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 mt-4 p-1 rounded-xl bg-black/40 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setErrorStatus(null);
                  setRegisteredSuccess(false);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'signin'
                    ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Admin Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setErrorStatus(null);
                  setRegisteredSuccess(false);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'register'
                    ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Request Registration (Pending Approval)
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 space-y-5">
            {/* PENDING APPROVAL LOCK BANNER */}
            {errorStatus?.type === 'pending' && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 animate-fade-in space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                    <Clock className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white flex items-center gap-2">
                      <span>Access Locked: Awaiting Database Permission</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        STATUS: PENDING
                      </span>
                    </h4>
                    <p className="text-xs text-amber-200/90 mt-1 leading-relaxed">
                      Account for <strong className="text-white">{errorStatus.adminName}</strong> (ID: {errorStatus.employeeId}) has been registered in the database, but requires approval from the <strong>Master Super Admin</strong> before you can log in.
                    </p>
                  </div>
                </div>

                {errorStatus.adminId && (
                  <div className="pt-2 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] text-amber-300/80">
                      Want to simulate instant approval for testing?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSimulateInstantApprove(errorStatus.adminId!)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve in Database & Login Now</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* REJECTED / INVALID ERROR BANNER */}
            {errorStatus && errorStatus.type !== 'pending' && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-rose-200 flex items-start gap-2.5 text-xs animate-fade-in">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorStatus.message}</span>
              </div>
            )}

            {/* SUCCESSFUL REGISTRATION SCREEN */}
            {registeredSuccess && (
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-200 text-center space-y-3 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-white">
                    Registration Queued for Database Permission!
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                    Your administrator application for <strong className="text-white">{submittedAdminName}</strong> was saved in the database with status <span className="font-mono text-amber-400 font-bold">PENDING</span>.
                  </p>
                  <p className="text-[11px] text-slate-400 mt-2">
                    The Master Super Admin must approve your registration from the <strong>Admin Approvals</strong> panel before this account can enter the system.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('signin');
                      setRegisteredSuccess(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white text-xs font-bold hover:brightness-110 shadow-lg"
                  >
                    Back to Admin Sign In (Manual Entry) →
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1: ADMIN SIGN IN */}
            {activeTab === 'signin' && !registeredSuccess && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Official Admin Email or Employee ID
                  </label>
                  <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#00E5FF]/50">
                    <Mail className="w-4 h-4 text-[#00E5FF] mr-2.5 flex-shrink-0" />
                    <input
                      type="text"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Enter official admin email or Employee ID"
                      required
                      autoComplete="off"
                      className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Security Password
                  </label>
                  <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#00E5FF]/50">
                    <Lock className="w-4 h-4 text-[#00E5FF] mr-2.5 flex-shrink-0" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="off"
                      className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] via-[#1D4E8F] to-[#00E5FF] bg-[length:200%_auto] hover:bg-right text-white font-bold text-sm shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span>Verifying Database Authorization...</span>
                  ) : (
                    <>
                      <span>Authorize & Enter Admin Hub</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Security Compliance Notice */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00E5FF]" />
                    <span>Restricted Campus Security Gateway</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">256-Bit Encrypted</span>
                </div>
              </form>
            )}

            {/* TAB 2: REQUEST ADMIN REGISTRATION */}
            {activeTab === 'register' && !registeredSuccess && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Full Legal Name
                    </label>
                    <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2">
                      <User className="w-3.5 h-3.5 text-[#00E5FF] mr-2 flex-shrink-0" />
                      <input
                        type="text"
                        value={regData.name}
                        onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                        required
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Official Campus Email
                    </label>
                    <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2">
                      <Mail className="w-3.5 h-3.5 text-[#00E5FF] mr-2 flex-shrink-0" />
                      <input
                        type="email"
                        value={regData.email}
                        onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                        required
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Campus Employee ID
                    </label>
                    <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2">
                      <BadgeCheck className="w-3.5 h-3.5 text-[#00E5FF] mr-2 flex-shrink-0" />
                      <input
                        type="text"
                        value={regData.employeeId}
                        onChange={(e) => setRegData({ ...regData, employeeId: e.target.value })}
                        placeholder="e.g. SIT-SEC-552"
                        required
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Requested Admin Role
                    </label>
                    <select
                      value={regData.role}
                      onChange={(e) => setRegData({ ...regData, role: e.target.value as AdminRole })}
                      className="w-full bg-black/40 rounded-xl border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 cursor-pointer"
                    >
                      <option value="operator" className="bg-[#0B132B]">Gate / ANPR Operator</option>
                      <option value="facility_manager" className="bg-[#0B132B]">Facility Manager</option>
                      <option value="security_officer" className="bg-[#0B132B]">Security Officer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Department / Division
                    </label>
                    <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2">
                      <Building className="w-3.5 h-3.5 text-[#00E5FF] mr-2 flex-shrink-0" />
                      <input
                        type="text"
                        value={regData.department}
                        onChange={(e) => setRegData({ ...regData, department: e.target.value })}
                        required
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <div className="relative flex items-center bg-black/40 rounded-xl border border-white/15 px-3 py-2">
                      <Phone className="w-3.5 h-3.5 text-[#00E5FF] mr-2 flex-shrink-0" />
                      <input
                        type="tel"
                        value={regData.phone}
                        onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                        required
                        className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                    Justification / Purpose for Admin Rights
                  </label>
                  <textarea
                    rows={2}
                    value={regData.reasonForAccess}
                    onChange={(e) => setRegData({ ...regData, reasonForAccess: e.target.value })}
                    placeholder="Briefly state your role requirement for accessing parking slots and ANPR gates..."
                    required
                    className="w-full bg-black/40 rounded-xl border border-white/15 p-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F59B] to-[#1D4E8F] text-white font-bold text-xs shadow-[0_0_20px_rgba(0,245,155,0.3)] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span>Submitting to Database Approval Queue...</span>
                  ) : (
                    <>
                      <ShieldAlert className="w-4 h-4" />
                      <span>Submit Registration for Master Admin Approval</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
