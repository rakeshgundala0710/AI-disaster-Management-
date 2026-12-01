import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Radio,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('commander@emergency.gov.in');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      login(email, password);
      setIsLoading(false);
      navigate('/');
    }, 600);
  };

  const handleDemoSelect = (demoEmail) => {
    setEmail(demoEmail);
    login(demoEmail, 'demo123');
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full flex bg-navy-900 text-slate-100 selection:bg-rose-500 selection:text-white">
      {/* Left side: Hero & Status telemetry */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-850 to-slate-900 border-r border-navy-800">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 to-orange-500 shadow-xl shadow-rose-600/30 ring-4 ring-white/10">
              <ShieldAlert className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-wider text-white">
                  AEGIS<span className="text-rose-500">·AI</span>
                </span>
                <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-400 uppercase tracking-widest border border-rose-500/30">
                  DEFENSE & CIV-PROT
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                National Incident Command & Explainable AI Response
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>National Early Warning Grid: OPERATIONAL</span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Explainable AI-Driven Disaster Severity & Dynamic Resource Allocation.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Harness machine learning ensembles with TreeSHAP feature attribution to predict disaster severity in seconds and coordinate multi-agency emergency logistics in real-time.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-navy-800">
            <div className="p-3 rounded-xl bg-navy-850/70 border border-navy-800">
              <span className="text-xs text-slate-400 block mb-0.5">Prediction Confidence</span>
              <span className="text-xl font-mono font-bold text-white">96.8%</span>
            </div>
            <div className="p-3 rounded-xl bg-navy-850/70 border border-navy-800">
              <span className="text-xs text-slate-400 block mb-0.5">Average Dispatch Latency</span>
              <span className="text-xl font-mono font-bold text-emerald-400">&lt; 3.5 Mins</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between border-t border-navy-800/80 pt-6">
          <span>Aegis Command Platform v2.4</span>
          <span className="font-mono">Security Encrypted: AES-256</span>
        </div>
      </div>

      {/* Right side: Login Card */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left space-y-1">
            <div className="lg:hidden flex justify-center mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-600/30">
                <ShieldAlert className="h-7 w-7" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Command Portal Sign-In
            </h1>
            <p className="text-xs text-slate-400">
              Enter authorized emergency officer credentials to access telemetry
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Official Emergency Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="commander@emergency.gov.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-navy-700 bg-navy-800 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-300">
                  Access Key / Password
                </label>
                <a href="#demo" className="text-[11px] text-rose-400 hover:text-rose-300">
                  Demo Autofill Below
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-navy-700 bg-navy-800 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Authenticate Command Access</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Logins Section */}
          <div className="pt-4 border-t border-navy-800 space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Instant Demo Access Profiles:
            </span>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSelect('commander@emergency.gov.in')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-navy-850 hover:bg-navy-800 border border-navy-700/80 text-left transition-colors text-xs"
              >
                <div>
                  <span className="font-semibold text-white block">Commander Srinivas K</span>
                  <span className="text-[11px] text-slate-400">National Incident Controller (Level 5)</span>
                </div>
                <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('priya.medic@emergency.gov.in')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-navy-850 hover:bg-navy-800 border border-navy-700/80 text-left transition-colors text-xs"
              >
                <div>
                  <span className="font-semibold text-white block">Dr. Priya Sundaram</span>
                  <span className="text-[11px] text-slate-400">Chief Medical Relief Director</span>
                </div>
                <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

