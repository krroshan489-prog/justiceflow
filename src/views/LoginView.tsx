import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Scale, 
  ShieldCheck, 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  AlertCircle,
  Building2,
  CheckCircle2,
  Fingerprint
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';

export const LoginView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sso' | 'credentials'>('sso');
  const [email, setEmail] = useState('admin@highcourt.gov.in');
  const [password, setPassword] = useState('••••••••••••');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useCaseContext();
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      login(email, activeTab === 'sso' ? 'eCourts_SSO' : 'Password');
      setIsLoading(false);
      navigate('/dashboard');
    }, 600);
  };

  const handleQuickDemoLogin = (roleEmail: string) => {
    setEmail(roleEmail);
    setIsLoading(true);
    setTimeout(() => {
      login(roleEmail, 'eCourts_SSO');
      setIsLoading(false);
      navigate('/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen bg-court-50 flex flex-col justify-center items-center p-4 selection:bg-amber-500 selection:text-white">
      {/* Top back link */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xs font-semibold text-court-600 hover:text-court-900 transition-colors">
          <Scale className="w-4 h-4 text-amber-500" />
          <span>JusticeFlow Portal</span>
        </Link>
        <div className="flex items-center gap-1.5 text-[11px] text-court-500 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Security Protocol 4.2 Active</span>
        </div>
      </div>

      {/* Main Split Authentication Card */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-court-200/80 shadow-institutional overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-court-900 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-court-950 mx-auto shadow-md mb-3">
            <Scale className="w-7 h-7 stroke-[2.2]" />
          </div>

          <h1 className="text-xl font-extrabold tracking-tight">Judicial Officer Access</h1>
          <p className="text-xs text-court-300 mt-1">
            High Court Case Triage & Pendency Management System
          </p>
        </div>

        {/* Tab Selector: Government SSO vs Judicial ID */}
        <div className="grid grid-cols-2 border-b border-court-200/80 bg-court-50/50">
          <button
            type="button"
            onClick={() => setActiveTab('sso')}
            className={`py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'sso'
                ? 'bg-white text-court-900 border-b-2 border-amber-500 shadow-xs'
                : 'text-court-500 hover:text-court-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-amber-600" />
            <span>e-Courts SSO</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('credentials')}
            className={`py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'credentials'
                ? 'bg-white text-court-900 border-b-2 border-amber-500 shadow-xs'
                : 'text-court-500 hover:text-court-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-court-600" />
            <span>Judicial ID / Pass</span>
          </button>
        </div>

        <div className="p-6 md:p-8">
          {activeTab === 'sso' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/70 text-center">
                <div className="w-10 h-10 rounded-full bg-court-900 text-amber-400 flex items-center justify-center mx-auto mb-2 font-black text-sm">
                  ⚖️
                </div>
                <h3 className="text-xs font-bold text-court-900 uppercase tracking-wide">
                  National Judicial Data Grid (NJDG)
                </h3>
                <p className="text-[11px] text-court-600 mt-1 leading-relaxed">
                  Authenticate using certified e-Courts SSO credentials or Digital Signature Certificate (DSC token).
                </p>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleLogin}
                className="w-full py-3 px-4 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs flex items-center justify-center gap-3 shadow-md hover:shadow-lg transition-all border border-court-700 hover:scale-[1.01]"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4 text-amber-400" />
                    <span>Login with e-Courts SSO</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <span className="text-[11px] text-court-500 font-medium">Or Quick Switch Demo Profile:</span>
                <div className="flex flex-col gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('admin@highcourt.gov.in')}
                    className="px-3 py-1.5 rounded-lg bg-court-100 hover:bg-court-200 text-court-800 text-[11px] font-mono font-medium flex items-center justify-between transition-colors"
                  >
                    <span>Principal Registrar</span>
                    <span className="text-[10px] text-amber-600 font-bold">admin@highcourt.gov.in →</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('bench.clerk@sessionscourt.gov.in')}
                    className="px-3 py-1.5 rounded-lg bg-court-100 hover:bg-court-200 text-court-800 text-[11px] font-mono font-medium flex items-center justify-between transition-colors"
                  >
                    <span>Sessions Court Clerk</span>
                    <span className="text-[10px] text-court-600 font-bold">bench.clerk@sessions.gov.in →</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-court-700 uppercase tracking-wider mb-1.5">
                  Court Email / Judicial ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-court-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. admin@highcourt.gov.in"
                    className="w-full pl-10 pr-3 py-2 text-xs font-mono bg-court-50/50 border border-court-200 rounded-lg text-court-900 focus:outline-none focus:ring-2 focus:ring-court-800/10 focus:border-court-800 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-court-700 uppercase tracking-wider">
                    Password
                  </label>
                  <a href="#reset" onClick={(e) => { e.preventDefault(); alert("Contact High Court IT Directorate for DSC Token password reset."); }} className="text-[11px] text-court-500 hover:text-court-800">
                    Reset Token?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-court-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 text-xs bg-court-50/50 border border-court-200 rounded-lg text-court-900 focus:outline-none focus:ring-2 focus:ring-court-800/10 focus:border-court-800 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-court-600 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="rounded text-court-800 focus:ring-0"
                  />
                  <span>Remember device (24h)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Authenticate & Access Docket</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Secure Disclaimers */}
          <div className="mt-6 pt-5 border-t border-court-200/70 text-center">
            <div className="inline-flex items-center gap-1.5 text-[10px] text-court-500 uppercase tracking-wider font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Restricted Judicial System</span>
            </div>
            <p className="text-[10px] text-court-400 mt-1 leading-relaxed">
              Restricted system for authorized court staff and judicial officers. Unauthorized access attempts are monitored and recorded under IT Act Sec 43.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

