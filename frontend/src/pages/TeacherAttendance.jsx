import { useState, useEffect } from 'react';
import { UserCheck, AlertCircle, Calendar, Clock, Search, Check, X, FileText, TrendingUp, TrendingDown, Star, AlertTriangle, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useAcademicYear } from '../context/AcademicYearContext';

const statusStyle = {
    P: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200',
    A: 'bg-red-100 text-red-700 hover:bg-red-200',
    L: 'bg-amber-100 text-amber-700 hover:bg-amber-200',
};

const TeacherAttendance = () => {
    const { user } = useAuth();
    const { selectedYear, academicYears, setSelectedYear } = useAcademicYear();
    const [teachers, setTeachers] = useState([]);
    const [attendanceRows, setAttendanceRows] = useState([]);
    const [search, setSearch] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [period, setPeriod] = useState('daily');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    const fetchTeachers = async () => {
        try {
            const { data } = await axios.get('/api/teachers?status=Active', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setTeachers(data);
            return data;
        } catch (error) {
            console.error('Error fetching teachers:', error);
            return [];
        }
    };

    const fetchAttendance = async (currentDate) => {
        try {
            const { data } = await axios.get(`/api/teacher-attendance?date=${currentDate}&academicYear=${selectedYear}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            return data;
        } catch (error) {
            console.error('Error fetching attendance:', error);
            return [];
        }
    };

    const fetchStats = async () => {
        try {
            const { data } = await axios.get(`/api/teacher-attendance/stats?academicYear=${selectedYear}&period=${period}&date=${date}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const teacherList = await fetchTeachers();
            const attendanceList = await fetchAttendance(date);

            // Merge attendance with teacher list
            const initialRows = teacherList.map(teacher => {
                const record = attendanceList.find(a => a.teacherId === teacher.id);
                return {
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    department: teacher.subject || 'Staff',
                    status: record ? record.status : 'A', // Default to Absent until clocked in or marked
                    reason: record ? record.reason : '',
                    checkIn: record ? record.checkIn : null,
                    checkOut: record ? record.checkOut : null,
                };
            });
            setAttendanceRows(initialRows);
            await fetchStats();
            setLoading(false);
        };
        loadData();
    }, [date, selectedYear, period]);

    const filtered = attendanceRows.filter(item =>
        item.teacherName.toLowerCase().includes(search.toLowerCase())
    );

    const handleStatusUpdate = (teacherId, newStatus) => {
        setAttendanceRows(attendanceRows.map(row =>
            row.teacherId === teacherId ? { ...row, status: newStatus } : row
        ));
    };

    const handleClockIn = async (teacherId, teacherName) => {
        if (!selectedYear || selectedYear === 'All') {
            alert('Fadlan dooro sanad dugsiyeedka (Please select an academic year)');
            return;
        }

        try {
            const { data } = await axios.post('/api/teacher-attendance/clock-in', 
                { teacherId, teacherName, academicYear: selectedYear },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            setAttendanceRows(attendanceRows.map(row =>
                row.teacherId === teacherId ? { ...row, checkIn: data.checkIn, status: data.status } : row
            ));
            alert(`${teacherName} clocked in successfully! Status: ${data.status === 'P' ? 'Present' : 'Late'}`);
        } catch (error) {
            console.error('Error clocking in:', error);
            alert(error.response?.data?.message || 'Failed to clock in');
        }
    };

    const handleClockOut = async (teacherId, teacherName) => {
        if (!selectedYear || selectedYear === 'All') {
            alert('Fadlan dooro sanad dugsiyeedka (Please select an academic year)');
            return;
        }

        try {
            const { data } = await axios.post('/api/teacher-attendance/clock-out', 
                { teacherId, academicYear: selectedYear },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            setAttendanceRows(attendanceRows.map(row =>
                row.teacherId === teacherId ? { ...row, checkOut: data.checkOut } : row
            ));
            alert(`${teacherName} clocked out successfully!`);
        } catch (error) {
            console.error('Error clocking out:', error);
            alert(error.response?.data?.message || 'Failed to clock out');
        }
    };

    const handleSave = async () => {
        if (!selectedYear || selectedYear === 'All') {
            alert('Fadlan dooro sanad dugsiyeedka (Please select an academic year)');
            return;
        }

        try {
            const attendanceData = attendanceRows.map(row => ({
                ...row,
                date,
                academicYear: selectedYear
            }));
            await axios.post('/api/teacher-attendance', 
                { attendanceData },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            alert('Attendance saved successfully!');
            fetchStats();
        } catch (error) {
            console.error('Error saving attendance:', error);
            alert('Failed to save attendance');
        }
    };

    const markAllPresent = () => {
        setAttendanceRows(attendanceRows.map(row => ({ ...row, status: 'P' })));
    };

    return (
        <div className="max-w-[1500px] mx-auto pb-10 px-4 lg:px-6">
            <style>
                {`
                @media print {
                    @page { size: A4 landscape; margin: 10mm; }
                    .no-print { display: none !important; }
                    .print-only { display: block !important; }
                    body { 
                        background: white !important; 
                        font-size: 8pt !important; 
                        color: black !important; 
                        margin: 0 !important;
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important;
                    }
                    .p-6, .px-6, .pb-10, .max-w-7xl { padding: 0 !important; margin: 0 !important; max-width: 100% !important; }
                    .shadow-sm, .shadow-md, .shadow-lg { box-shadow: none !important; border: none !important; }
                    .rounded-2xl, .rounded-xl, .rounded-3xl { border-radius: 0 !important; }
                    
                    /* Table Styling */
                    .overflow-x-auto { overflow: visible !important; }
                    table { width: 100% !important; border-collapse: collapse !important; border: 0.5pt solid black !important; }
                    th, td { border: 0.5pt solid black !important; padding: 4px !important; text-align: left !important; font-size: 7.5pt !important; }
                    th { background-color: #f2f2f2 !important; font-weight: bold !important; text-transform: uppercase !important; }
                    
                    .print-header { 
                        display: block !important; 
                        margin-bottom: 20px; 
                        border-bottom: 2pt solid #000; 
                        padding-bottom: 10px; 
                    }
                    .bg-emerald-100 { background-color: #ecfdf5 !important; }
                    .bg-red-100 { background-color: #fef2f2 !important; }
                    .bg-amber-100 { background-color: #fffbeb !important; }
                }
                .print-header { display: none; }
                .print-only { display: none; }
                `}
            </style>

            {/* Print Header */}
            <div className="print-header">
                <h1 className="text-2xl font-black text-gray-900 uppercase">Teacher Attendance Report</h1>
                <div className="flex gap-6 mt-1 text-xs font-bold text-gray-600">
                    <p>Date: {date}</p>
                    <p>Total Teachers: {teachers.length}</p>
                </div>
            </div>
            <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-2 sm:px-0">
                <div className="text-center sm:text-left">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Teacher Attendance History</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 uppercase font-black tracking-widest">Teacher tracking and statistics</p>
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
                    <button
                        onClick={() => window.print()}
                        className="no-print flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[10px] font-black uppercase text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                    <select
                        value={period}
                        onChange={e => setPeriod(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-purple-600 font-black outline-none cursor-pointer hover:border-purple-600 no-print shadow-sm"
                    >
                        <option value="daily">Maalin (Daily)</option>
                        <option value="weekly">Isbuuc (Weekly)</option>
                        <option value="monthly">Bil (Monthly)</option>
                        <option value="yearly">Sannad (Yearly)</option>
                    </select>
                    <select
                        value={selectedYear}
                        onChange={e => setSelectedYear(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-blue-600 font-black outline-none cursor-pointer hover:border-[#2563EB] no-print shadow-sm"
                    >
                        {academicYears.map(y => <option key={y._id || y.name} value={y.name}>{y.name}</option>)}
                    </select>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 bg-white font-bold outline-none cursor-pointer hover:border-[#2563EB] no-print shadow-sm"
                    />
                    <button
                        onClick={handleSave}
                        className="no-print flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white rounded-xl text-xs font-black uppercase hover:bg-[#1d4ed8] transition-all shadow-sm active:scale-95"
                    >
                        <Check className="h-4 w-4" /> Save
                    </button>
                </div>
            </div>

            {/* Statistics Section - Responsive Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
                {/* Best Teacher */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Star className="h-16 w-16 text-yellow-500" />
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-yellow-50 rounded-lg">
                            <Star className="h-5 w-5 text-yellow-600" />
                        </div>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Best Performing</p>
                    </div>
                    <p className="text-xl font-bold text-gray-900 truncate">
                        {stats?.bestTeacher ? stats.bestTeacher.teacherName : 'N/A'}
                    </p>
                    <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" /> {stats?.bestTeacher?.presentCount || 0} Days Present
                    </p>
                </div>

                {/* Most Late */}
                <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group col-span-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock className="h-16 w-16 text-amber-500" />
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-50 rounded-lg">
                            <Clock className="h-5 w-5 text-amber-600" />
                        </div>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Most Late Arrival</p>
                    </div>
                    <p className="text-xl font-bold text-gray-900 truncate">
                        {stats?.mostLateTeacher ? stats.mostLateTeacher.teacherName : 'N/A'}
                    </p>
                    <p className="text-xs text-amber-600 mt-1 font-medium flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> {stats?.mostLateTeacher?.lateCount || 0} Times Late
                    </p>
                </div>

                {/* Earliest Arriver */}
                <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group col-span-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="h-16 w-16 text-purple-500" />
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 rounded-lg">
                            <Clock className="h-5 w-5 text-purple-600" />
                        </div>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Earliest Check-In</p>
                    </div>
                    <p className="text-xl font-bold text-gray-900 truncate">
                        {stats?.earlyBird ? stats.earlyBird.teacherName : 'N/A'}
                    </p>
                    <p className="text-xs text-purple-600 mt-1 font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Avg Start: {stats?.earlyBird ? new Date(stats.earlyBird.avgCheckInMinutes * 60 * 1000).toISOString().substring(11, 16) : '--:--'}
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <UserCheck className="w-5 h-5 text-[#2563EB]" />
                        </div>
                        <TrendingUp className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Present Today</p>
                    <h3 className="text-2xl font-black text-gray-900">{stats?.present || 0}</h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-2 bg-red-50 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <TrendingDown className="w-4 h-4 text-red-500" />
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Absent Today</p>
                    <h3 className="text-2xl font-black text-gray-900">{stats?.absent || 0}</h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-2 bg-amber-50 rounded-lg">
                            <Clock className="w-5 h-5 text-amber-600" />
                        </div>
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Late Arrivals</p>
                    <h3 className="text-2xl font-black text-gray-900">{stats?.late || 0}</h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <Calendar className="w-5 h-5 text-[#2563EB]" />
                        </div>
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Avg Attendance</p>
                    <h3 className="text-2xl font-black text-gray-900">{stats?.avgAttendance || '0%'}</h3>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-4 py-5 border-b border-gray-100 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between bg-gray-50/50 no-print">
                        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-full lg:w-80 shadow-sm focus-within:ring-2 focus-within:ring-[#2563EB]/20 focus-within:border-[#2563EB] transition-all">
                            <Search className="h-4 w-4 text-gray-400 shrink-0" />
                            <input
                                type="text"
                                placeholder="Search teacher by name..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="bg-transparent text-sm text-gray-600 outline-none w-full placeholder-gray-400"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">Quick Actions:</span>
                            <button
                                onClick={markAllPresent}
                                className="px-4 py-2 text-xs font-bold bg-white text-[#2563EB] rounded-xl border border-blue-200 hover:bg-blue-50 transition-all shadow-sm active:scale-95"
                            >
                                Mark All Present
                            </button>
                        </div>
                    </div>

                    {/* Printable Report Table */}
                    <div className="print-only mt-8 pb-8">
                        <table className="w-full text-sm border-collapse">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="p-2 text-left border">Magaca Macalinka</th>
                                    <th className="p-2 text-left border">Saacada Bilaabay (Avg)</th>
                                    <th className="p-2 text-left border">Saacada Dhameeyey (Avg)</th>
                                    <th className="p-2 text-left border">Saacado Shaqeeyey</th>
                                    <th className="p-2 text-center border">Ku Imaaday Xilliga (P)</th>
                                    <th className="p-2 text-center border">Soo Daahay (L)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats?.stats?.map((s) => (
                                    <tr key={s.teacherId}>
                                        <td className="p-2 border font-bold">{s.teacherName}</td>
                                        <td className="p-2 border">{s.avgCheckInMinutes < 1440 ? new Date(s.avgCheckInMinutes * 60 * 1000).toISOString().substring(11, 16) : '--:--'}</td>
                                        <td className="p-2 border">{s.avgCheckOutMinutes > 0 ? new Date(s.avgCheckOutMinutes * 60 * 1000).toISOString().substring(11, 16) : '--:--'}</td>
                                        <td className="p-2 border">{s.hoursWorked} Saacadood</td>
                                        <td className="p-2 border text-center">{s.presentCount}</td>
                                        <td className="p-2 border text-center">{s.lateCount}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="overflow-x-auto no-print">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50/80 text-gray-500 uppercase text-[10px] font-bold tracking-widest">
                                <tr>
                                    <th className="px-6 py-4 text-left">Teacher Name</th>
                                    <th className="px-6 py-4 text-left">Department</th>
                                    <th className="px-6 py-4 text-left no-print">Internal Actions</th>
                                    <th className="px-6 py-4 text-left">Status</th>
                                    <th className="px-6 py-4 text-left">Reason / Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-400">Loading attendance data...</td></tr>
                                ) : filtered.map((s) => (
                                    <tr key={s.teacherId} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-bold text-gray-900 whitespace-nowrap">{s.teacherName}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium">{s.department}</td>
                                        <td className="px-6 py-4 no-print">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex gap-2">
                                                    {!s.checkIn ? (
                                                        <button
                                                            onClick={() => handleClockIn(s.teacherId, s.teacherName)}
                                                            className="px-4 py-2 bg-linear-to-b from-red-500 via-red-600 to-red-800 text-white rounded-full border border-red-900 shadow-[0_4px_10px_rgba(220,38,38,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:brightness-110 active:scale-95 transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1"
                                                        >
                                                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                                                            In School
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-green-600 font-bold flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
                                                            <Check className="h-3 w-3" /> {new Date(s.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    )}

                                                    {!s.checkOut && s.checkIn && (
                                                        <button
                                                            onClick={() => handleClockOut(s.teacherId, s.teacherName)}
                                                            className="px-4 py-2 bg-linear-to-b from-amber-400 via-amber-600 to-amber-700 text-white rounded-full border border-amber-800 shadow-[0_4px_10px_rgba(217,119,6,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:brightness-110 active:scale-95 transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1"
                                                        >
                                                            Out School
                                                        </button>
                                                    )}
                                                    {s.checkOut && (
                                                        <span className="text-xs text-amber-600 font-bold flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                                                            <Clock className="h-3 w-3" /> {new Date(s.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 min-w-[280px]">
                                            <div className="flex gap-1.5">
                                                {[
                                                    { label: 'Present', val: 'P' },
                                                    { label: 'Absent', val: 'A' },
                                                    { label: 'Late', val: 'L' }
                                                ].map(st => (
                                                    <button
                                                        key={st.val}
                                                        onClick={() => handleStatusUpdate(s.teacherId, st.val)}
                                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all border ${s.status === st.val ? statusStyle[st.val] + ' border-transparent shadow-sm scale-105' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'}`}
                                                    >
                                                        {s.status === st.val && <Check className="h-3 w-3 inline mr-1" />}
                                                        {st.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="text"
                                                placeholder="Add a note..."
                                                value={s.reason}
                                                onChange={(e) => {
                                                    const newRows = [...attendanceRows];
                                                    const index = newRows.findIndex(r => r.teacherId === s.teacherId);
                                                    newRows[index].reason = e.target.value;
                                                    setAttendanceRows(newRows);
                                                }}
                                                className="w-full bg-transparent border-b border-transparent hover:border-gray-200 focus:border-green-500 outline-none py-1 text-xs text-gray-500 transition-all"
                                            />
                                        </td>
                                    </tr>
                                ))}
                                {!loading && filtered.length === 0 && (
                                    <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <Search className="h-8 w-8 text-gray-200" />
                                            <p>No teachers matching "{search}" found.</p>
                                        </div>
                                    </td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
            </div>

            {/* Overall Teacher Stats Table - Long term view */}
            <div className="mt-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Overall Statistics (Life-time Stats)</h2>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden whitespace-nowrap">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Teacher</th>
                                    <th className="px-6 py-4">Present</th>
                                    <th className="px-6 py-4">Absent</th>
                                    <th className="px-6 py-4">Late</th>
                                    <th className="px-6 py-4 text-center">Avg. Check-In</th>
                                    <th className="px-6 py-4">Performance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 font-medium">
                                {stats?.stats?.map((teacher, i) => {
                                    const attendanceRate = teacher.totalDays > 0 
                                        ? (((teacher.presentCount + teacher.lateCount) / teacher.totalDays) * 100).toFixed(1) 
                                        : '0';
                                    return (
                                        <tr key={i} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">{teacher.teacherName}</td>
                                            <td className="px-6 py-4 text-[#2563EB]">{teacher.presentCount}</td>
                                            <td className="px-6 py-4 text-red-600">{teacher.absentCount}</td>
                                            <td className="px-6 py-4 text-amber-600">{teacher.lateCount}</td>
                                            <td className="px-6 py-4 text-left font-mono text-[10px] text-gray-400">
                                                {teacher.avgCheckIn ? new Date(teacher.avgCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-gray-100 rounded-full h-2 overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${Number(attendanceRate) > 90 ? 'bg-emerald-500' : Number(attendanceRate) > 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                            style={{ width: `${attendanceRate}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-xs text-gray-500">{attendanceRate}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
    );
};

export default TeacherAttendance;
