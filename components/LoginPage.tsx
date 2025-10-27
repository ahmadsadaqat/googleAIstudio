import React, { useState } from 'react';
import { NexoLogo } from './NexoLogo';
import { EyeIcon, EyeOffIcon } from './IconComponents';

interface LoginPageProps {
  onLogin: (email: string, pass: string) => void;
  loginError: string | null;
  theme: 'light' | 'dark'; // theme prop is kept for consistency but the design is dark
}

// Fix: Added `style` prop to allow for inline styling like `animationDelay`.
const BarChartIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 32 32" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 28V12h6v16H4zM13 28V4h6v24h-6zM22 28V18h6v10h-6z"/>
    </svg>
);

const PieChartIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z M12,4A8,8 0 0,1 20,12H12V4Z" />
    </svg>
);

const LineGraphIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="3" xmlns="http://www.w3.org/2000/svg">
        <path d="M 5 45 L 20 25 L 35 35 L 50 15 L 65 20 L 80 5 L 95 15" />
        <circle cx="20" cy="25" r="3" fill="currentColor" stroke="none" />
        <circle cx="35" cy="35" r="3" fill="currentColor" stroke="none" />
        <circle cx="50" cy="15" r="3" fill="currentColor" stroke="none" />
        <circle cx="65" cy="20" r="3" fill="currentColor" stroke="none" />
        <circle cx="80" cy="5" r="3" fill="currentColor" stroke="none" />
        <circle cx="95" cy="15" r="3" fill="currentColor" stroke="none" />
    </svg>
);

const DotsIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="30" cy="10" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="50" cy="10" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="70" cy="10" r="2" fill="currentColor" opacity="0.4"/>
        <circle cx="90" cy="10" r="2" fill="currentColor" opacity="0.2"/>
        <circle cx="10" cy="30" r="2" fill="currentColor" opacity="0.4"/>
        <circle cx="30" cy="30" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="50" cy="30" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="70" cy="30" r="2" fill="currentColor" opacity="0.2"/>
        <circle cx="90" cy="30" r="2" fill="currentColor" opacity="0.5"/>
        <circle cx="10" cy="50" r="2" fill="currentColor" opacity="0.2"/>
        <circle cx="30" cy="50" r="2" fill="currentColor" opacity="0.5"/>
        <circle cx="50" cy="50" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="70" cy="50" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="90" cy="50" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="10" cy="70" r="2" fill="currentColor" opacity="0.5"/>
        <circle cx="30" cy="70" r="2" fill="currentColor" opacity="0.2"/>
        <circle cx="50" cy="70" r="2" fill="currentColor" opacity="0.4"/>
        <circle cx="70" cy="70" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="90" cy="70" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="10" cy="90" r="2" fill="currentColor" opacity="0.1"/>
        <circle cx="30" cy="90" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="50" cy="90" r="2" fill="currentColor" opacity="0.2"/>
        <circle cx="70" cy="90" r="2" fill="currentColor" opacity="0.5"/>
        <circle cx="90" cy="90" r="2" fill="currentColor" opacity="0.1"/>
    </svg>
);

const NetworkIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="6" fill="currentColor" stroke="none" opacity="0.5"/>
        <circle cx="20" cy="25" r="5" fill="currentColor" stroke="none" opacity="0.5"/>
        <circle cx="80" cy="30" r="5" fill="currentColor" stroke="none" opacity="0.5"/>
        <circle cx="30" cy="80" r="4" fill="currentColor" stroke="none" opacity="0.5"/>
        <circle cx="75" cy="75" r="4" fill="currentColor" stroke="none" opacity="0.5"/>
        <path d="M50 50 L 20 25" opacity="0.3"/>
        <path d="M50 50 L 80 30" opacity="0.3"/>
        <path d="M50 50 L 30 80" opacity="0.3"/>
        <path d="M50 50 L 75 75" opacity="0.3"/>
        <path d="M20 25 L 80 30" opacity="0.3"/>
        <path d="M75 75 L 30 80" opacity="0.3"/>
    </svg>
);

const GaugeIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 100 50" stroke="currentColor" strokeWidth="4" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M 5 45 A 45 45 0 0 1 95 45" strokeLinecap="round" />
        <path d="M 50 45 L 20 10" strokeLinecap="round" />
    </svg>
);


const LoginPage: React.FC<LoginPageProps> = ({ onLogin, loginError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden bg-gradient-to-br from-[#0a101f] to-[#121c33] text-gray-300 font-sans">
        {/* Background Graphics */}
        <div className="absolute inset-0 z-0 opacity-50" aria-hidden="true">
            <BarChartIcon className="absolute top-1/4 left-[5%] w-32 h-32 text-nexo-teal/10 blur-xl transform-gpu rotate-12 animate-float" style={{ animationDelay: '2s' }} />
            <PieChartIcon className="absolute bottom-[10%] right-[8%] w-40 h-40 text-nexo-teal-light/10 blur-xl transform-gpu -rotate-12 animate-float" style={{ animationDelay: '0s' }}/>
            <LineGraphIcon className="absolute bottom-1/2 left-[10%] w-48 h-48 text-nexo-teal-light/5 blur-xl transform-gpu rotate-12 animate-float" style={{ animationDelay: '4s' }} />
            <DotsIcon className="absolute top-[15%] right-[10%] w-32 h-32 text-nexo-teal/10 blur-xl transform-gpu rotate-45 animate-float" style={{ animationDelay: '6s' }} />
            <NetworkIcon className="absolute bottom-[15%] left-[40%] w-36 h-36 text-nexo-teal/5 blur-xl transform-gpu -rotate-45 animate-float" style={{ animationDelay: '8s' }} />
            <GaugeIcon className="absolute top-[55%] right-[15%] w-28 h-28 text-nexo-teal-light/5 blur-xl transform-gpu rotate-12 animate-float" style={{ animationDelay: '10s' }} />
            <div className="absolute top-[-50px] left-[-50px] w-96 h-96 bg-nexo-teal/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-nexo-teal-light/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 w-full max-w-sm">
            <div className="relative p-8 space-y-6 rounded-2xl shadow-2xl backdrop-blur-lg bg-[#141d32]/50 border border-white/10 overflow-hidden">
                {/* Sheen Effect */}
                <div className="absolute top-0 left-0 w-1/2 h-full animate-sheen bg-white z-0" aria-hidden="true" />
                
                <div className="relative z-10 flex flex-col items-center">
                    <NexoLogo className="w-16 h-auto mb-4" />
                    <h1 className="text-4xl font-bold text-center text-white tracking-widest">
                        NEXO4HR
                    </h1>
                    <p className="mt-2 text-lg text-gray-400">Login</p>
                </div>
                
                <form className="relative z-10 mt-6 space-y-6" onSubmit={handleSubmit} noValidate>
                    <div>
                        <input
                            id="email-address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            placeholder="Email"
                            className="appearance-none bg-transparent relative block w-full px-3 py-3 border-b-2 placeholder-gray-500 focus:outline-none focus:border-nexo-teal-light sm:text-sm transition-colors border-white/20"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                placeholder="Password"
                                className="pr-10 appearance-none bg-transparent relative block w-full px-3 py-3 border-b-2 placeholder-gray-500 focus:outline-none focus:border-nexo-teal-light sm:text-sm transition-colors border-white/20"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 flex items-center pr-3"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <EyeOffIcon className="h-5 w-5 text-gray-400 hover:text-gray-200" />
                                ) : (
                                    <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-200" />
                                )}
                            </button>
                        </div>
                    </div>

                    {loginError && <p className="text-red-400 text-sm text-center font-medium bg-red-500/10 py-2 rounded-md">{loginError}</p>}

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-nexo-teal to-nexo-teal-light hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-nexo-teal-light transition-all duration-300 animate-glow"
                        >
                            Login
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
  );
};

export default LoginPage;