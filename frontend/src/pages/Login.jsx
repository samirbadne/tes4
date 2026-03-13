import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Lock, Camera, Send, Loader2, X } from 'lucide-react';

const Login = () => {
    // Authentication State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Forgot Password State
    const [showForgot, setShowForgot] = useState(false);
    const [forgotFullName, setForgotFullName] = useState('');
    const [forgotUsername, setForgotUsername] = useState('');
    const [forgotMessage, setForgotMessage] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotSuccess, setForgotSuccess] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        setError('');
        try {
            await axios.post('/api/reset-requests', { 
                fullName: forgotFullName,
                username: forgotUsername, 
                message: forgotMessage 
            });
            setForgotSuccess('Codsigaaga waa la diray!');
            setTimeout(() => {
                setShowForgot(false);
                setForgotSuccess('');
                setForgotFullName('');
                setForgotUsername('');
                setForgotMessage('');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Khalad ayaa dhacay');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(username, password);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0a0f1d]">
            {/* ── Background Elements ────────────────────────────────────────────── */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 blur-[120px] rounded-full" />
            <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-cyan-500/5 blur-[80px] rounded-full" />
            <div className="absolute bottom-[20%] left-[10%] w-[350px] h-[350px] bg-indigo-500/5 blur-[100px] rounded-full" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />

            {/* ── Login Card ────────────────────────────────────────────────────── */}
            <div className="relative z-10 w-full max-w-[420px] mx-4 animate-in fade-in zoom-in duration-500">
                <div className="absolute -left-1 top-1/4 bottom-1/4 w-[2px] bg-blue-400 blur-[2px] hidden sm:block opacity-50" />
                <div className="absolute -right-1 top-1/4 bottom-1/4 w-[2px] bg-blue-400 blur-[2px] hidden sm:block opacity-50" />

                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-10 sm:p-12 overflow-hidden">
                    
                    {/* Header Section */}
                    <div className="flex flex-col items-center mb-10">
                        <div className="relative mb-6">
                            <div className="w-24 h-24 rounded-full border border-blue-400/40 flex items-center justify-center relative z-10 bg-blue-500/5">
                                <Camera className="w-10 h-10 text-white/90" />
                            </div>
                            <div className="absolute inset-0 w-24 h-24 rounded-full border border-white/5 scale-125 animate-pulse" />
                        </div>
                    </div>

                    {/* Form Section */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[13px] font-bold text-rose-300 text-center animate-shake">
                                {error}
                            </div>
                        )}

                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-white/40 group-focus-within:text-blue-400 transition-colors" />
                            </div>
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="block w-full h-[56px] pl-14 pr-3 bg-white/5 border-none rounded-xl text-white placeholder-white/20 focus:bg-white/10 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all duration-300 font-medium"
                                placeholder="Username"
                            />
                        </div>

                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-white/40 group-focus-within:text-blue-400 transition-colors" />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full h-[56px] pl-14 pr-3 bg-white/5 border-none rounded-xl text-white placeholder-white/20 focus:bg-white/10 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all duration-300 font-medium"
                                placeholder="••••••••••••"
                            />
                        </div>

                        <div className="flex items-center justify-between px-1 pt-1">
                            <label className="flex items-center group cursor-pointer">
                                <div className="relative w-4 h-4 mr-2.5">
                                    <input
                                        type="checkbox"
                                        className="peer absolute opacity-0 cursor-pointer"
                                    />
                                    <div className="absolute inset-0 bg-white/5 border border-white/20 rounded peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all duration-200" />
                                    <svg viewBox="0 0 24 24" className="absolute inset-[2px] w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none">
                                        <path fill="currentColor" d="M21 7L9 19l-5.5-5.5 1.41-1.41L9 16.17 19.59 5.59L21 7z" />
                                    </svg>
                                </div>
                                <span className="text-[13px] font-medium text-white/40 group-hover:text-white/60 transition-colors">Remember me</span>
                            </label>

                            <button
                                type="button"
                                onClick={() => setShowForgot(true)}
                                className="text-[13px] font-medium text-white/30 hover:text-blue-400 transition-all italic"
                            >
                                Forgot Password?
                            </button>
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="group w-full h-[56px] bg-[#004e89] hover:bg-[#005f99] active:scale-[0.98] text-white rounded-xl text-sm font-black tracking-[0.1em] uppercase transition-all duration-300 shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        LOGIN
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Footer / Contact Link */}
                    <div className="mt-8 text-center">
                        <p className="text-[12px] font-semibold text-white/20">
                            Don't have an account?{' '}
                            <a href="#" className="text-blue-400/60 hover:text-blue-400 transition-colors uppercase tracking-wider ml-1">
                                Contact Admin
                            </a>
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Forgot Password Modal ────────────────────────────────────────── */}
            {showForgot && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="relative w-full max-w-[400px] bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300 text-left">
                        <button 
                            onClick={() => setShowForgot(false)}
                            className="absolute top-6 right-6 p-2 rounded-xl hover:bg-white/10 text-white/40 hover:text-white transition-all"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4 border border-blue-400/30">
                                <Lock className="w-8 h-8 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-black text-white">Reset Password</h3>
                            <p className="text-sm text-white/40 mt-2">Geli tafaasiisha si aad u dirto codsi reset ah.</p>
                        </div>

                        {forgotSuccess ? (
                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold text-center">
                                {forgotSuccess}
                            </div>
                        ) : (
                            <form onSubmit={handleForgotSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Magacaaga Saddexan</label>
                                    <input
                                        type="text"
                                        required
                                        value={forgotFullName}
                                        onChange={(e) => setForgotFullName(e.target.value)}
                                        className="w-full h-[52px] px-5 bg-white/5 border-none rounded-xl text-white placeholder-white/10 focus:bg-white/8 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all font-medium"
                                        placeholder="Tusaale: Mohamed Ahmed Ali"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Username-kaaga</label>
                                    <input
                                        type="text"
                                        required
                                        value={forgotUsername}
                                        onChange={(e) => setForgotUsername(e.target.value)}
                                        className="w-full h-[52px] px-5 bg-white/5 border-none rounded-xl text-white placeholder-white/10 focus:bg-white/8 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all font-medium"
                                        placeholder="Username-kaaga"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Fariintaada ama Gmail</label>
                                    <textarea
                                        required
                                        value={forgotMessage}
                                        onChange={(e) => setForgotMessage(e.target.value)}
                                        className="w-full h-[80px] px-5 py-3 bg-white/5 border-none rounded-xl text-white placeholder-white/10 focus:bg-white/8 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all font-medium resize-none"
                                        placeholder="Fariin noo soo qor ama email-kaaga..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={forgotLoading}
                                    className="w-full h-[56px] bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-black tracking-widest uppercase transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-600/20 disabled:opacity-50"
                                >
                                    {forgotLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Request <Send className="w-4 h-4" /></>}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
