import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Loader2, GraduationCap } from 'lucide-react';

const Login = () => {
    // Branding State
    const [branding, setBranding] = useState({
        logo: localStorage.getItem('login_logo') || null,
        schoolName: localStorage.getItem('system_config') ? JSON.parse(localStorage.getItem('system_config')).schoolName : 'AI-HAFID SKILLS'
    });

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
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#f0f2f5] p-4">
            <div className="w-full max-w-[450px]">
                {/* ── Login Card ────────────────────────────────────────────────────── */}
                <div className="bg-white rounded-4xl shadow-2xl p-6 sm:p-10 flex flex-col items-center border border-gray-100">
                    
                    {/* Logo Section */}
                    <div className="mb-4">
                        <div className="w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center relative">
                            {branding.logo ? (
                                <img src={branding.logo} alt="School Logo" className="w-full h-full object-contain" />
                            ) : (
                                <GraduationCap className="w-24 h-24 sm:w-32 sm:h-32 text-green-700" />
                            )}
                        </div>
                    </div>

                    {/* School Name */}
                    <h1 className="text-2xl sm:text-4xl font-black text-[#2e86de] mb-4 sm:mb-6 tracking-tight text-center uppercase break-words px-2">
                        {branding.schoolName}
                    </h1>

                    <p className="text-xl sm:text-2xl font-bold text-gray-800 mb-8 sm:mb-10 text-center">
                        Please sign in to get access.
                    </p>

                    {/* Form Section */}
                    <form onSubmit={handleSubmit} className="w-full space-y-6">
                        {error && (
                            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-600 text-center uppercase font-bold">
                                {error}
                            </div>
                        )}

                        <div className="relative">
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="block w-full h-[60px] px-5 bg-[#e8f0fe] border border-gray-100 rounded-xl text-lg text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-400 transition-all font-medium"
                                placeholder="Username"
                            />
                        </div>

                        <div className="relative">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full h-[60px] px-5 bg-[#e8f0fe] border border-gray-100 rounded-xl text-lg text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-400 transition-all font-medium"
                                placeholder="••••••"
                            />
                        </div>

                        <div className="flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={() => setShowForgot(true)}
                                className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-all"
                            >
                                Lost your password?
                            </button>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-[70px] bg-[#228be6] hover:bg-[#1c7ed6] active:scale-[0.99] text-white rounded-xl text-2xl font-bold transition-all duration-200 flex items-center justify-center disabled:opacity-50 shadow-lg shadow-blue-200"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-8 h-8 animate-spin" />
                                ) : (
                                    "Log in"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* ── Forgot Password Modal ─────────────────── */}
            {showForgot && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm shadow-2xl">
                    <div className="relative w-full max-w-[400px] bg-white rounded-lg p-8 shadow-2xl border border-gray-100">
                        <button 
                            onClick={() => setShowForgot(false)}
                            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            ✕
                        </button>

                        <div className="text-center mb-6">
                            <h3 className="text-xl font-black text-gray-900 uppercase">Miyaad ilowday Password-ka?</h3>
                            <p className="text-sm text-gray-500 mt-2 font-bold">Fadlan nala soo xiriir si aan kuu caawino.</p>
                        </div>

                        {forgotSuccess ? (
                            <div className="p-4 rounded bg-green-50 text-green-700 text-sm font-black text-center animate-pulse">
                                {forgotSuccess}
                            </div>
                        ) : (
                            <form onSubmit={handleForgotSubmit} className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    value={forgotFullName}
                                    onChange={(e) => setForgotFullName(e.target.value)}
                                    className="w-full h-[50px] px-4 bg-gray-50 border border-gray-200 rounded text-sm font-bold focus:outline-none focus:ring-1 focus:ring-blue-400"
                                    placeholder="Magacaaga oo buuxa"
                                />
                                <input
                                    type="text"
                                    required
                                    value={forgotUsername}
                                    onChange={(e) => setForgotUsername(e.target.value)}
                                    className="w-full h-[50px] px-4 bg-gray-50 border border-gray-200 rounded text-sm font-bold focus:outline-none focus:ring-1 focus:ring-blue-400"
                                    placeholder="Username-kaaga"
                                />
                                <textarea
                                    required
                                    value={forgotMessage}
                                    onChange={(e) => setForgotMessage(e.target.value)}
                                    className="w-full h-[100px] px-4 py-3 bg-gray-50 border border-gray-200 rounded text-sm font-bold focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
                                    placeholder="Fariintaada..."
                                />
                                <button
                                    type="submit"
                                    disabled={forgotLoading}
                                    className="w-full h-[56px] bg-blue-600 hover:bg-blue-700 text-white rounded font-black uppercase tracking-widest transition-all disabled:opacity-50"
                                >
                                    {forgotLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Dir Codsiga"}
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
