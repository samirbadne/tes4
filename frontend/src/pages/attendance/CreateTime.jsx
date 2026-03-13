import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Clock, Save, Settings, AlertCircle, Printer } from 'lucide-react';

const CreateTime = () => {
    const { user } = useAuth();
    const [config, setConfig] = useState({
        startTime: '07:30',
        lateTime: '08:00',
        absentTime: '09:00'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const fetchConfig = async () => {
        try {
            const { data } = await axios.get('/api/attendance-config', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            if (data) setConfig(data);
        } catch (err) {
            console.error('Error fetching config:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConfig();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            await axios.post('/api/attendance-config', config, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setMessage('Settings Saved');
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error('Error saving config:', err);
            setMessage('Error occurred while saving.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500 italic">Loading time system...</div>;

    return (
        <div className="max-w-3xl mx-auto pb-10">
            <style>
                {`
                @media print {
                    @page { size: A4 portrait; margin: 20mm; }
                    .no-print { display: none !important; }
                    body { background: white !important; font-size: 11pt !important; color: black !important; }
                    .shadow-xl { box-shadow: none !important; border: 1px solid #eee !important; }
                    .bg-blue-600 { background: #f8fafc !important; color: black !important; border-bottom: 2px solid #000 !important; }
                    .text-white { color: black !important; }
                    .bg-gray-50 { background: transparent !important; border: 1px solid #eee !important; }
                    input { border: none !important; background: transparent !important; padding: 0 !important; font-size: 14pt !important; }
                    .rounded-2xl { border-radius: 0 !important; }
                    .print-header { display: block !important; margin-bottom: 30px; text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; }
                    .time-label { font-weight: bold; text-transform: uppercase; font-size: 10pt; color: #666; }
                }
                .print-header { display: none; }
                `}
            </style>

            <div className="print-header">
                <h1 className="text-2xl font-black uppercase">Official Time Policy</h1>
                <p className="text-sm font-bold text-gray-600 mt-1 uppercase tracking-widest">Smart Teacher Management System (STMS)</p>
            </div>

            <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                        <Clock className="h-7 w-7 text-[#2563EB]" />
                        Time Management
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage attendance time settings.</p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-black uppercase text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
                >
                    <Printer className="w-3.5 h-3.5" /> Print Policy
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-[#2563EB] p-6 text-white flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold">STMS - Time Matrix</h2>
                        <p className="text-blue-100 text-xs mt-1 uppercase tracking-widest font-semibold no-print">Smart Teacher Management System</p>
                    </div>
                    <Settings className="h-8 w-8 opacity-20 no-print" />
                </div>

                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
                    {message && (
                        <div className={`p-4 rounded-xl flex items-center gap-3 font-bold text-sm no-print ${message.includes('Saved') ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                            {message.includes('Saved') ? <Settings className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                            {message}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                        {/* Start Time */}
                        <div className="space-y-3 group">
                            <label className="time-label text-xs font-black text-gray-400 uppercase tracking-widest block group-focus-within:text-[#2563EB] transition-colors">Start Time</label>
                            <div className="relative">
                                <input
                                    type="time"
                                    value={config.startTime}
                                    onChange={(e) => setConfig({ ...config, startTime: e.target.value })}
                                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-[#2563EB] focus:bg-white outline-none transition-all font-black text-xl text-gray-800"
                                    required
                                />
                                <div className="absolute top-0 right-0 h-full flex items-center pr-4 pointer-events-none no-print">
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight no-print">Early Scan Limit</p>
                        </div>

                        {/* Late Time */}
                        <div className="space-y-3 group">
                            <label className="time-label text-xs font-black text-gray-400 uppercase tracking-widest block group-focus-within:text-amber-500 transition-colors">Late Limit</label>
                            <div className="relative">
                                <input
                                    type="time"
                                    value={config.lateTime}
                                    onChange={(e) => setConfig({ ...config, lateTime: e.target.value })}
                                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-amber-50 focus:border-amber-500 focus:bg-white outline-none transition-all font-black text-xl text-gray-800"
                                    required
                                />
                                <div className="absolute top-0 right-0 h-full flex items-center pr-4 pointer-events-none no-print">
                                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight no-print">Mark as 'Late' After</p>
                        </div>

                        {/* Absent Time */}
                        <div className="space-y-3 group">
                            <label className="time-label text-xs font-black text-gray-400 uppercase tracking-widest block group-focus-within:text-red-500 transition-colors">Absent Limit</label>
                            <div className="relative">
                                <input
                                    type="time"
                                    value={config.absentTime}
                                    onChange={(e) => setConfig({ ...config, absentTime: e.target.value })}
                                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-red-50 focus:border-red-500 focus:bg-white outline-none transition-all font-black text-xl text-gray-800"
                                    required
                                />
                                <div className="absolute top-0 right-0 h-full flex items-center pr-4 pointer-events-none no-print">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight no-print">System Lockdown Time</p>
                        </div>
                    </div>

                    <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100/50 flex items-start gap-4">
                        <div className="bg-[#2563EB] p-2 rounded-lg shadow-lg shadow-blue-200 no-print">
                            <AlertCircle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm font-black text-blue-900 uppercase tracking-widest">Verification Required</p>
                            <p className="text-xs text-blue-700/70 mt-1 leading-relaxed font-bold">
                                Changing these times will immediately affect teacher attendance calculations across all modules.
                                <span className="hidden print:inline"> This document represents the current active time policy for the institution.</span>
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-black py-4 rounded-xl shadow-xl shadow-blue-100 transition-all flex items-center justify-center gap-3 group no-print uppercase tracking-[0.2em] text-xs"
                    >
                        {saving ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Save className="h-4 w-4 group-hover:scale-110 transition-transform" />
                                Save Configuration
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateTime;
