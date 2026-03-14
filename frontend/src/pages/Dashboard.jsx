import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { loadCardConfig, SIZE_OPTIONS } from './DashboardSettings';
import { useAuth } from '../context/AuthContext';
import { useAcademicYear } from '../context/AcademicYearContext';
import { 
    Users, 
    UserCheck, 
    Calendar, 
    DollarSign, 
    TrendingUp, 
    BookOpen, 
    Clock, 
    Award,
    ChevronDown,
    Printer,
    Download,
    Search,
    Filter,
    UserMinus,
    Clock4,
    CheckCircle2,
    XCircle,
    TrendingDown,
    GraduationCap,
    Wallet,
    PieChart as PieChartIcon,
    FileText,
    Check,
    X,
    AlertCircle,
    Settings,
    Info,
    Save,
    AlertTriangle
} from 'lucide-react';
import { 
    ResponsiveContainer, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Cell,
    LineChart,
    Line
} from 'recharts';


// ── Shared helpers ──────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon, color, iconSize }) => {
    // iconSize is the SIZE_MAP key; fall back to the legacy className-based color
    const sz = SIZE_MAP?.[iconSize] || { px: 24, boxW: 'w-16', boxH: 'h-16', boxR: 'rounded-2xl' };
    return (
        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-6 hover:shadow-md transition-all duration-300 group h-full">
            <div className={`${sz.boxW} ${sz.boxH} ${sz.boxR} ${color} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105`}>
                {React.isValidElement(icon) ? React.cloneElement(icon, { size: sz.px, strokeWidth: 2.5 }) : icon}
            </div>
            <div className="flex flex-col justify-center">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
                <h3 className="text-3xl font-black text-slate-900 leading-none">{value}</h3>
                {sub && <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mt-1.5">{sub}</p>}
            </div>
        </div>
    );
};

const TopStudentCard = ({ student, rank, color }) => (
    <div className="flex-none w-64 bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color.bg} ${color.text}`}>
            {rank <= 3 ? <Award className="h-6 w-6" /> : <span className="font-black text-lg">#{rank}</span>}
        </div>
        <div className="min-w-0">
            <h4 className="text-sm font-black text-gray-900 truncate uppercase">{student.name}</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{student.grade}</p>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-black text-blue-600">{student.total} pts</span>
                <span className="text-[10px] font-bold text-gray-300">•</span>
                <span className="text-xs font-black text-gray-600">{student.avg}%</span>
            </div>
        </div>
    </div>
);

const TabButton = ({ label, active, onClick }) => (
    <button 
        onClick={onClick}
        className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
            active 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
        }`}
    >
        {label}
    </button>
);

// ── Icon map for dynamic rendering ──────────────────────────────────────
const ICON_MAP = {
    Users, UserCheck, BookOpen, DollarSign, CheckCircle2,
    Clock, TrendingDown, Wallet, TrendingUp, Settings,
};

const COLOR_MAP = {
    blue:    { bg: 'bg-blue-50',    border: 'border-blue-100',    text: 'text-blue-600',    iconBg: 'bg-blue-100/50',    statColor: 'bg-blue-50 text-blue-600' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600', iconBg: 'bg-emerald-100/50', statColor: 'bg-emerald-50 text-emerald-600' },
    amber:   { bg: 'bg-amber-50',   border: 'border-amber-100',   text: 'text-amber-600',   iconBg: 'bg-amber-100/50',   statColor: 'bg-amber-50 text-amber-600' },
    rose:    { bg: 'bg-rose-50',    border: 'border-rose-100',    text: 'text-rose-600',    iconBg: 'bg-rose-100/50',    statColor: 'bg-rose-50 text-rose-600' },
    purple:  { bg: 'bg-purple-50',  border: 'border-purple-100',  text: 'text-purple-600',  iconBg: 'bg-purple-100/50',  statColor: 'bg-purple-50 text-purple-600' },
    slate:   { bg: 'bg-slate-50',   border: 'border-slate-100',   text: 'text-slate-600',   iconBg: 'bg-slate-100/50',   statColor: 'bg-slate-50 text-slate-600' },
    indigo:  { bg: 'bg-indigo-50',  border: 'border-indigo-100',  text: 'text-indigo-600',  iconBg: 'bg-indigo-100/50',  statColor: 'bg-indigo-50 text-indigo-600' },
    cyan:    { bg: 'bg-cyan-50',    border: 'border-cyan-100',    text: 'text-cyan-600',    iconBg: 'bg-cyan-100/50',    statColor: 'bg-cyan-50 text-cyan-600' },
    orange:  { bg: 'bg-orange-50',  border: 'border-orange-100',  text: 'text-orange-600',  iconBg: 'bg-orange-100/50',  statColor: 'bg-orange-50 text-orange-600' },
    teal:    { bg: 'bg-teal-50',    border: 'border-teal-100',    text: 'text-teal-600',    iconBg: 'bg-teal-100/50',    statColor: 'bg-teal-50 text-teal-600' },
};

// Size lookup  { px, boxW, boxH, boxR }
const SIZE_MAP = Object.fromEntries(SIZE_OPTIONS.map(s => [s.key, s]));

const AdminStats = ({ data = {}, cardConfig }) => {
    const formatCurrency = (val) => `$${(val || 0).toLocaleString()}`;
    const cfg = cardConfig;

    const financeDataMap = {
        totalFees: data.finance?.totalFees,
        collected: data.finance?.collected,
        pending:   data.finance?.pending,
        expenses:  data.finance?.expenses,
        salary:    data.finance?.salaries,
        netIncome: data.finance?.netIncome,
    };

    const financeKeys = ['totalFees', 'collected', 'pending', 'expenses', 'salary', 'netIncome'];

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* 1. Academic Units Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {['students', 'teachers', 'classes'].map((key) => {
                    const c = cfg[key];
                    const style = COLOR_MAP[c.color] || COLOR_MAP.blue;
                    const IconComp = ICON_MAP[c.icon] || Users;
                    const valueMap = {
                        students: data.students?.total || 0,
                        teachers: data.teachers || 0,
                        classes:  data.classes || 0,
                    };
                    const subMap = {
                        students: `${data.students?.male || 0} MADOW / ${data.students?.female || 0} DHAB`,
                        teachers: 'ACTIVE INSTRUCTORS',
                        classes:  'REGISTERED GRADES',
                    };
                    return (
                        <StatCard
                            key={key}
                            label={c.label}
                            value={valueMap[key]}
                            sub={subMap[key]}
                            icon={<IconComp />}
                            color={style.statColor}
                            iconSize={c.iconSize}
                        />
                    );
                })}
            </div>

            {/* 2. Financial Performance Matrix */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Financial Matrix</h3>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Real-time revenue & expense tracking</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                    {financeKeys.map((key) => {
                        const c = cfg[key];
                        const style = COLOR_MAP[c.color] || COLOR_MAP.slate;
                        const IconComp = ICON_MAP[c.icon] || DollarSign;
                        const sz = SIZE_MAP?.[c.iconSize] || { px: 18, boxW: 'w-8', boxH: 'h-8', boxR: 'rounded-xl' };
                        return (
                            <div key={key} className={`${style.bg} p-4 rounded-2xl border ${style.border} shadow-sm flex flex-col justify-between hover:scale-[1.02] transition-all relative group overflow-hidden`}>
                                <div className="flex justify-between items-start">
                                    <div className={`${sz.boxW} ${sz.boxH} ${sz.boxR} flex items-center justify-center ${style.iconBg} ${style.text} transition-all duration-300`}>
                                        <IconComp size={sz.px} strokeWidth={2.5} />
                                    </div>
                                    <p className={`text-[8px] font-black uppercase tracking-widest ${style.text} opacity-70`}>{c.label}</p>
                                </div>
                                <div className="mt-4">
                                    <h4 className={`text-lg font-black ${style.text} leading-none truncate`}>{formatCurrency(financeDataMap[key])}</h4>
                                    <div className={`h-1 w-6 mt-2 rounded-full ${style.text.replace('text', 'bg')}`} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const AdmissionStats = ({ data = {} }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Total Applicat..." value={data.totalApplications || 0} sub="Registered" icon={<Users />} color="bg-blue-50 text-blue-600" />
            <StatCard label="Enrolled Stude..." value={data.enrolledStudents || 0} sub="Active Students" icon={<UserCheck />} color="bg-emerald-50 text-emerald-600" />
            <StatCard label="Pending Review" value={data.pendingReview || 0} sub="Awaiting Approval" icon={<Clock />} color="bg-amber-50 text-amber-600" />
            <StatCard label="Rejected" value={data.rejected || 0} sub="Denied Applications" icon={<XCircle />} color="bg-rose-50 text-rose-600" />
        </div>
    );
};

const StudentStats = ({ data = {} }) => {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Attendance" value={`${data.attendancePercentage || 0}%`} sub="Elite Status" icon={<Users />} color="bg-blue-50 text-blue-600" />
                <StatCard label="Academic" value={data.gpa || '0.0'} sub="Dean's List" icon={<GraduationCap />} color="bg-emerald-50 text-emerald-600" />
                <StatCard label="Upcoming" value={data.upcomingExamsCount || 0} sub="Next 14 Days" icon={<BookOpen />} color="bg-purple-50 text-purple-600" />
                <StatCard label="Absences" value={data.totalAbsences || 0} sub="Total Missed" icon={<TrendingDown />} color="bg-rose-50 text-rose-600" />
            </div>
            
            <div className="max-w-xs">
                <StatCard label="My Fee Balance" value={`$${data.feeBalance || 0}`} sub="Remaining Am..." icon={<DollarSign />} color="bg-amber-50 text-amber-600" />
            </div>
        </div>
    );
};

const TeacherStats = ({ data = {}, onClockIn, onClockOut }) => {
    const checkInTime = data.myAttendance?.checkIn ? new Date(data.myAttendance.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:-- --';
    const checkOutTime = data.myAttendance?.checkOut ? new Date(data.myAttendance.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:-- --';
    const hasCheckedIn = !!data.myAttendance?.checkIn;
    const hasCheckedOut = !!data.myAttendance?.checkOut;

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
                {/* STMS Time Matrix Card - Replaces Quick Attendance */}
                <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all">
                    {/* Header - STMS Style */}
                    <div className="bg-[#2563EB] p-4 flex justify-between items-center shadow-lg">
                        <div>
                            <h2 className="text-sm font-black text-white tracking-tight">STMS - Time Matrix</h2>
                            <p className="text-[8px] text-blue-100 font-bold uppercase tracking-widest opacity-80">SMART TEACHER MANAGEMENT SYSTEM</p>
                        </div>
                        <div className="bg-white/10 p-1.5 rounded-lg backdrop-blur-md">
                            <Settings className="h-4 w-4 text-white opacity-80" />
                        </div>
                    </div>

                    <div className="p-6 space-y-6 flex-grow flex flex-col justify-between">
                        {/* Time Slots */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Check-in Time</label>
                                <div className="bg-slate-50 rounded-2xl p-3 border border-gray-100 flex items-center justify-between">
                                    <span className="text-sm font-black text-slate-800">{checkInTime}</span>
                                    <div className="relative">
                                        <Clock className="h-5 w-5 text-slate-900" />
                                        <div className={`absolute top-0 right-[-1px] w-2 h-2 rounded-full border border-slate-50 ${hasCheckedIn ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-[#F59E0B] uppercase tracking-widest">Check-out Time</label>
                                <div className="bg-slate-50 rounded-2xl p-3 border border-gray-100 flex items-center justify-between">
                                    <span className="text-sm font-black text-slate-800">{checkOutTime}</span>
                                    <div className="relative">
                                        <Clock className="h-5 w-5 text-slate-900" />
                                        <div className={`absolute top-0 right-[-1px] w-2 h-2 rounded-full border border-slate-50 ${hasCheckedOut ? 'bg-emerald-500' : hasCheckedIn ? 'bg-[#F59E0B]' : 'bg-gray-300'}`} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Verification Section */}
                        <div className="bg-blue-50/50 rounded-2xl p-3 border border-blue-100 flex items-center gap-3">
                            <Info className="h-4 w-4 text-[#2563EB] shrink-0" />
                            <p className="text-[10px] font-bold text-[#3B82F6]">Recording your check-in/out will sync with administration logs.</p>
                        </div>

                        {/* Control Button - Styled as STMS Pill */}
                        {!hasCheckedIn ? (
                            <button 
                                onClick={() => onClockIn(data.teacherId, data.teacherName)}
                                className="w-full py-4 bg-gradient-to-b from-red-500 via-red-600 to-red-800 text-white rounded-full border border-red-900 shadow-[0_4px_10px_rgba(220,38,38,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:brightness-110 active:scale-95 transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5"
                            >
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div> IN SCHOOL
                            </button>
                        ) : !hasCheckedOut ? (
                            <button 
                                onClick={() => onClockOut(data.teacherId)}
                                className="w-full py-4 bg-gradient-to-b from-amber-400 via-amber-600 to-amber-700 text-white rounded-full border border-amber-800 shadow-[0_4px_10px_rgba(217,119,6,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:brightness-110 active:scale-95 transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5"
                            >
                                <Clock className="w-3 h-3 text-white" /> OUT SCHOOL
                            </button>
                        ) : (
                            <div className="w-full bg-slate-50 text-slate-400 py-4 rounded-full font-black text-[10px] uppercase tracking-widest text-center border border-slate-100">
                                SHIFT COMPLETED
                            </div>
                        )}
                    </div>
                </div>

                {/* Vertical Stat Cards */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                    <StatCard label="MY CLASSES" value={data.myClassesCount || 0} sub="THIS TERM" icon={<BookOpen />} color="bg-blue-50 text-blue-600" />
                    <StatCard label="MY STUDENTS" value={data.myStudentsCount || 0} sub="ACROSS ALL CLASES" icon={<Users />} color="bg-emerald-50 text-emerald-600" />
                    <div className="sm:col-span-2">
                        <StatCard label="ACTIVE EXAMS" value={data.activeExamsCount || 0} sub="TAKE ACTION IN EXAM MENU" icon={<GraduationCap />} color="bg-[#F8F7FF] text-purple-600" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const FinanceStats = ({ data = {} }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Revenue Guud" value={`$${data.totalCollected?.toLocaleString() || 0}`} sub="Fees Collected" icon={<Wallet />} color="bg-emerald-50 text-emerald-600" />
            <StatCard label="Outstanding" value={`$${data.totalPending?.toLocaleString() || 0}`} sub="Yet to Collect" icon={<Clock />} color="bg-amber-50 text-amber-600" />
            <StatCard label="Expenses" value={`$${data.totalExpenses?.toLocaleString() || 0}`} sub="Operational Costs" icon={<DollarSign />} color="bg-rose-50 text-rose-600" />
            <StatCard label="Net Profit" value={`$${data.netRevenue?.toLocaleString() || 0}`} sub="School Balance" icon={<TrendingUp />} color="bg-blue-50 text-blue-600" />
        </div>
    );
};
;

const EmployeeAttendanceStats = ({ data = [] }) => {
    return (
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Employee Live Attendance</h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Real-time teacher presence tracking</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active Tracking</span>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            <th className="px-8 py-5">MACALINKA</th>
                            <th className="px-8 py-5 text-center">CHECK-IN</th>
                            <th className="px-8 py-5 text-center">CHECK-OUT</th>
                            <th className="px-8 py-5 text-center">WORK TIME</th>
                            <th className="px-8 py-5 text-center">Xaaladda</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((teacher, i) => (
                            <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-xs">
                                            {teacher.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <span className="block text-sm font-black text-slate-900">{teacher.name}</span>
                                            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{teacher.subject || 'Instructor'}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className={`inline-block text-[13px] font-black px-4 py-2 rounded-xl transition-all ${teacher.checkIn !== '-' ? 'bg-[#E6F9F3] text-[#00A36C]' : 'bg-gray-50 text-gray-300'}`}>
                                        {teacher.checkIn}
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className={`inline-block text-[13px] font-black px-4 py-2 rounded-xl transition-all ${teacher.checkOut !== '-' ? 'bg-[#FFF7E6] text-[#D97706]' : 'bg-gray-50 text-gray-300'}`}>
                                        {teacher.checkOut}
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className="text-sm font-black text-slate-700 tabular-nums">{teacher.totalWork}</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                        teacher.status === 'P' ? 'bg-emerald-100 text-emerald-700' :
                                        teacher.status === 'L' ? 'bg-amber-100 text-amber-700' :
                                        'bg-rose-100 text-rose-700'
                                    }`}>
                                        {teacher.status === 'P' ? 'Jooga' : teacher.status === 'L' ? 'Daahay' : 'Ma Joogo'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();
    const { selectedYear, academicYears } = useAcademicYear();
    const [stats, setStats] = useState(null);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(user.role === 'teacher' ? 'OVERVIEW' : 'ADMISSION');
    const [cardConfig, setCardConfig] = useState(loadCardConfig);

    // Listen for settings updates
    useEffect(() => {
        const handleConfigUpdate = () => setCardConfig(loadCardConfig());
        window.addEventListener('cardConfigUpdate', handleConfigUpdate);
        return () => window.removeEventListener('cardConfigUpdate', handleConfigUpdate);
    }, []);

    const config = {
        headers: { Authorization: `Bearer ${user.token}` }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [statsRes, teachersRes] = await Promise.all([
                    axios.get(`/api/dashboard/stats?academicYear=${selectedYear}`, config),
                    axios.get('/api/teachers?status=Active', config)
                ]);
                setStats(statsRes.data);
                setTeachers(teachersRes.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                setStats(null);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [selectedYear]);

    const handleClockIn = async (teacherId, teacherName) => {
        if (!selectedYear || selectedYear === 'All') {
            alert('Fadlan dooro sanad dugsiyeedka (Select Academic Year)');
            return;
        }
        try {
            await axios.post('/api/teacher-attendance/clock-in', 
                { teacherId, teacherName, academicYear: selectedYear },
                config
            );
            // Refresh stats to show updated attendance
            const { data } = await axios.get(`/api/dashboard/stats?academicYear=${selectedYear}`, config);
            setStats(data);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to clock in');
        }
    };

    const handleClockOut = async (teacherId) => {
        try {
            await axios.post('/api/teacher-attendance/clock-out', 
                { teacherId, academicYear: selectedYear },
                config
            );
            const { data } = await axios.get(`/api/dashboard/stats?academicYear=${selectedYear}`, config);
            setStats(data);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to clock out');
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-600/20 rounded-2xl" />
                    <div className="absolute top-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-2xl animate-spin shadow-lg shadow-blue-100" />
                </div>
                <div className="text-center">
                    <p className="text-[10px] font-black text-gray-900 uppercase tracking-[0.3em] animate-pulse">Dhisitaanka Warbixinta</p>
                    <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1 italic">Tafatirka xogta waa socotaa...</p>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="p-4 rounded-full bg-rose-50 text-rose-500">
                    <AlertCircle className="h-8 w-8" />
                </div>
                <div className="text-center">
                    <h2 className="text-lg font-black text-gray-900 uppercase">Khalad ayaa dhacay</h2>
                    <p className="text-xs font-bold text-gray-400 uppercase mt-1">Xogta Dashboard-ka lama soo saari karo hadda.</p>
                </div>
                <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest"
                >
                    Dib u kici
                </button>
            </div>
        );
    }

    const rankColors = [
        { bg: 'bg-amber-100', text: 'text-amber-600' }, // Gold
        { bg: 'bg-slate-100', text: 'text-slate-600' }, // Silver
        { bg: 'bg-orange-100', text: 'text-orange-600' }, // Bronze
        { bg: 'bg-blue-50', text: 'text-blue-600' },
        { bg: 'bg-emerald-50', text: 'text-emerald-600' },
        { bg: 'bg-indigo-50', text: 'text-indigo-600' },
    ];

    return (
        <div className="space-y-8 pb-10">
            {/* Dashboard Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                        {user.role === 'student' ? 'Student Dashboard' : user.role === 'teacher' ? 'Teacher Dashboard' : 'Admin Dashboard'}
                    </h1>
                    <p className="text-sm font-bold text-gray-400 mt-1">
                        Welcome back, <span className="text-gray-900">{user?.name || 'User'}</span>. 
                        Academic Year <span className="text-blue-600">{selectedYear === 'All' ? 'Wadarta' : selectedYear}</span>
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
                        <Printer className="h-4 w-4" /> Print Report
                    </button>
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                        <Download className="h-4 w-4" /> Export Data
                    </button>
                </div>
            </div>

            {/* Top 10 Students Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-amber-500" />
                    <h2 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Ardayda Ugu Sareysa — Top 10 Students</h2>
                </div>
                
                <div className="relative overflow-hidden group">
                    <div className="flex gap-4 pb-4 animate-ticker hover:[animation-play-state:paused]">
                        {/* First set of cards */}
                        {(stats?.topPerformers || []).map((student, i) => (
                            <TopStudentCard 
                                key={`first-${i}`} 
                                student={student} 
                                rank={i + 1} 
                                color={rankColors[i] || rankColors[3]} 
                            />
                        ))}
                        {/* Duplicate set for seamless loop */}
                        {(stats?.topPerformers || []).map((student, i) => (
                            <TopStudentCard 
                                key={`second-${i}`} 
                                student={student} 
                                rank={i + 1} 
                                color={rankColors[i] || rankColors[3]} 
                            />
                        ))}
                        {(!stats?.topPerformers || stats.topPerformers.length === 0) && (
                            <div className="w-full text-center py-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                No records found for this period
                            </div>
                        )}
                    </div>
                    {/* Visual Indicators */}
                    <div className="flex justify-end gap-1 mt-2">
                        <div className="h-1 w-6 bg-amber-400 rounded-full" />
                        <div className="h-1 w-2 bg-gray-200 rounded-full" />
                        <div className="h-1 w-2 bg-gray-200 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Role Based Navigation/Filters removed for a cleaner look */}

            {/* Main Content Area */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {user.role === 'admin' ? (
                    <AdminStats data={stats.admin || {}} cardConfig={cardConfig} />
                ) : user.role === 'student' ? (
                    <StudentStats data={stats.student || {}} />
                ) : (
                    <>
                        {activeTab === 'OVERVIEW' && (
                            <TeacherStats 
                                data={stats.teacher || {}} 
                                onClockIn={handleClockIn}
                                onClockOut={handleClockOut}
                            />
                        )}
                        {activeTab === 'ADMISSION' && user.role !== 'admin' && <AdmissionStats data={stats.admission || {}} />}
                        {activeTab === 'FINANCE' && <FinanceStats data={stats.finance || {}} />}
                        {activeTab === 'ACTIVITY' && (
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Activity Overview</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center p-3 rounded-2xl bg-blue-50/50">
                                            <span className="text-[11px] font-bold text-gray-600 uppercase">Active Teachers</span>
                                            <span className="text-lg font-black text-blue-600">{stats.activity?.activeTeachers || 0}</span>
                                        </div>
                                        <div className="flex justify-between items-center p-3 rounded-2xl bg-emerald-50/50">
                                            <span className="text-[11px] font-bold text-gray-600 uppercase">Avg Attendance</span>
                                            <span className="text-lg font-black text-emerald-600">{stats.activity?.avgAttendance || 0}%</span>
                                        </div>
                                        <div className="flex justify-between items-center p-3 rounded-2xl bg-rose-50/50">
                                            <span className="text-[11px] font-bold text-gray-600 uppercase">Absences</span>
                                            <span className="text-lg font-black text-rose-600">{stats.activity?.totalAbsences || 0}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center justify-center text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                                    Activity Trends (Coming Soon)
                                </div>
                            </div>
                        )}
                        {activeTab === 'EMPLOYEE ATTENDANCE' && (
                            <EmployeeAttendanceStats 
                                data={teachers.map(t => {
                                    const att = stats.activity?.teacherAttendanceList?.find(a => a.name === t.name);
                                    return { ...t, ...(att || { checkIn: '-', checkOut: '-', totalWork: '-', status: 'A' }) };
                                })} 
                                onClockIn={handleClockIn}
                                onClockOut={handleClockOut}
                            />
                        )}
                        {activeTab === 'ACADEMIC' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
                                    <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-2">
                                        <BookOpen className="h-5 w-5 text-purple-500" /> Upcoming Exams
                                    </h2>
                                    <div className="space-y-3">
                                        {(stats.academic?.upcomingExams || []).map((exam, i) => (
                                            <div key={i} className="flex justify-between p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">{exam.subject}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">{exam.grade}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-black text-blue-600">{exam.duration}</p>
                                                    <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full mt-1 inline-block">Active</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
                                    <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-2">
                                        <GraduationCap className="h-5 w-5 text-indigo-500" /> Grade Performance
                                    </h2>
                                    <div className="h-[250px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={stats.admission?.admissionByGrade || []}>
                                                <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 800 }} axisLine={false} tickLine={false} />
                                                <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={30} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                
                @keyframes ticker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(calc(-250px * 10 - 1rem * 10)); }
                }
                .animate-ticker {
                    display: flex;
                    width: max-content;
                    animation: ticker 30s linear infinite;
                }
            `}} />
        </div>
    );
};

export default Dashboard;