import TeacherAttendance from '../models/TeacherAttendance.js';
import Teacher from '../models/Teacher.js';
import AttendanceConfig from '../models/AttendanceConfig.js';

// @desc    Save or update teacher attendance
// @route   POST /api/teacher-attendance
// @access  Private
const saveTeacherAttendance = async (req, res) => {
    try {
        const { attendanceData } = req.body;

        if (!attendanceData || !Array.isArray(attendanceData)) {
            return res.status(400).json({ message: 'Invalid attendance data' });
        }

        const savedRecords = [];

        for (const record of attendanceData) {
            const { teacherId, teacherName, date, academicYear, status, reason } = record;

            // Update if exists, otherwise create
            const attendance = await TeacherAttendance.findOneAndUpdate(
                { teacherId, date, academicYear },
                { teacherName, status, reason },
                { upsert: true, new: true }
            );
            savedRecords.push(attendance);
        }

        res.status(201).json(savedRecords);
    } catch (error) {
        console.error('Save teacher attendance error:', error);
        res.status(500).json({ message: 'Server error saving attendance' });
    }
};

// @desc    Get teacher attendance history
// @route   GET /api/teacher-attendance
// @access  Private
const getTeacherAttendanceHistory = async (req, res) => {
    try {
        const { date, academicYear } = req.query;

        let query = {};
        if (date) {
            query.date = date;
        }
        if (academicYear) {
            query.academicYear = academicYear;
        }

        const attendance = await TeacherAttendance.find(query).sort({ date: -1, teacherName: 1 });
        res.json(attendance);
    } catch (error) {
        console.error('Get teacher attendance history error:', error);
        res.status(500).json({ message: 'Server error fetching history' });
    }
};

// @desc    Get teacher attendance statistics
// @route   GET /api/teacher-attendance/stats
// @access  Private
const getTeacherAttendanceStats = async (req, res) => {
    try {
        const { academicYear } = req.query;
        const allTeachers = await Teacher.find({ status: 'Active' });
        
        const matchStage = {};
        if (academicYear) matchStage.academicYear = academicYear;

        const attendanceStats = await TeacherAttendance.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$teacherId',
                    presentCount: { $sum: { $cond: [{ $eq: ['$status', 'P'] }, 1, 0] } },
                    absentCount: { $sum: { $cond: [{ $eq: ['$status', 'A'] }, 1, 0] } },
                    lateCount: { $sum: { $cond: [{ $eq: ['$status', 'L'] }, 1, 0] } },
                    totalDays: { $sum: 1 },
                    checkIns: { $push: '$checkIn' },
                    totalMinutesWorked: {
                        $sum: {
                            $cond: [
                                { $and: ['$checkIn', '$checkOut'] },
                                { $divide: [{ $subtract: ['$checkOut', '$checkIn'] }, 1000 * 60] },
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const statsMap = attendanceStats.reduce((acc, curr) => {
            acc[curr._id] = curr;
            return acc;
        }, {});

        const processedStats = allTeachers.map(t => {
            const s = statsMap[t.id] || {
                presentCount: 0,
                absentCount: 0,
                lateCount: 0,
                totalDays: 0,
                checkIns: [],
                totalMinutesWorked: 0
            };

            const validCheckins = s.checkIns.filter(c => c);
            let avgCheckIn = null;
            if (validCheckins.length > 0) {
                const totalCheckInMinutes = validCheckins.reduce((acc, c) => {
                    const date = new Date(c);
                    return acc + (date.getHours() * 60 + date.getMinutes());
                }, 0);
                const avgMin = totalCheckInMinutes / validCheckins.length;
                const h = Math.floor(avgMin / 60);
                const m = Math.round(avgMin % 60);
                avgCheckIn = new Date();
                avgCheckIn.setHours(h, m, 0, 0);
            }

            return {
                teacherId: t.id,
                teacherName: t.name,
                presentCount: s.presentCount,
                absentCount: s.absentCount,
                lateCount: s.lateCount,
                totalDays: s.totalDays,
                avgCheckIn: avgCheckIn,
                avgCheckInMinutes: validCheckins.length > 0 ? (s.checkIns.filter(c => c).reduce((acc, c) => {
                    const date = new Date(c);
                    return acc + (date.getHours() * 60 + date.getMinutes());
                }, 0) / validCheckins.length) : 1440,
                consistencyColor: s.lateCount > 3 ? 'text-red-600' : 'text-emerald-600',
                hoursWorked: (s.totalMinutesWorked / 60).toFixed(1)
            };
        });

        // For the stats displayed in the frontend cards
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = await TeacherAttendance.find({ date: today, academicYear });
        
        const summary = {
            present: todayAttendance.filter(a => a.status === 'P').length,
            late: todayAttendance.filter(a => a.status === 'L').length,
            absent: todayAttendance.filter(a => a.status === 'A').length,
            total: allTeachers.length,
            stats: processedStats,
            bestTeacher: processedStats.length > 0 ? [...processedStats].sort((a,b) => b.presentCount - a.presentCount)[0] : null,
            mostLateTeacher: processedStats.length > 0 ? [...processedStats].sort((a,b) => b.lateCount - a.lateCount)[0] : null,
            earlyBird: processedStats.length > 0 ? [...processedStats].filter(s => s.totalDays > 0).sort((a,b) => a.avgCheckInMinutes - b.avgCheckInMinutes)[0] : null,
            consistencyKing: processedStats.length > 0 ? [...processedStats].sort((a,b) => b.presentCount - a.presentCount)[0] : null,
            avgAttendance: processedStats.length > 0 
                ? (processedStats.reduce((acc, s) => acc + (s.totalDays > 0 ? ((s.presentCount + s.lateCount) / s.totalDays) : 1), 0) / processedStats.length * 100).toFixed(1) + '%'
                : '0%'
        };

        res.json(summary);
    } catch (error) {
        console.error('Get teacher attendance stats error:', error);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};

const handleExcuse = async (req, res) => {
    try {
        const { id, excuseStatus } = req.body;
        const attendance = await TeacherAttendance.findByIdAndUpdate(id, { excuseStatus }, { new: true });
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const submitExcuse = async (req, res) => {
    try {
        const { teacherId, date, reason, image } = req.body;
        const attendance = await TeacherAttendance.findOneAndUpdate(
            { teacherId, date },
            { excuseReason: reason, excuseImage: image, excuseStatus: 'Pending' },
            { upsert: true, new: true }
        );
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clock in a teacher
// @route   POST /api/teacher-attendance/clock-in
// @access  Private
const clockInTeacher = async (req, res) => {
    try {
        const { teacherId, teacherName, academicYear } = req.body;
        
        if (!academicYear) {
            return res.status(400).json({ message: 'Academic Year is required' });
        }

        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        const totalMin = hour * 60 + minute;

        const date = now.toISOString().split('T')[0];

        // Fetch dynamic config
        const config = await AttendanceConfig.findOne({ type: 'teacher', isActive: true });

        let startMin = 7 * 60 + 30; // Default 07:30
        let lateMin = 8 * 60;       // Default 08:00
        let absentMin = 9 * 60;     // Default 09:00

        if (config) {
            const [sh, sm] = config.startTime.split(':').map(Number);
            const [lh, lm] = config.lateTime.split(':').map(Number);
            const [ah, am] = config.absentTime.split(':').map(Number);

            startMin = sh * 60 + sm;
            lateMin = lh * 60 + lm;
            absentMin = ah * 60 + am;
        }

        let status = 'P'; 
        if (totalMin > absentMin) {
            status = 'A'; 
        } else if (totalMin > lateMin) {
            status = 'L';
        }

        const attendance = await TeacherAttendance.findOneAndUpdate(
            { teacherId, date, academicYear },
            {
                teacherName,
                status,
                $setOnInsert: { checkIn: now }
            },
            { upsert: true, new: true }
        );

        if (!attendance.checkIn) {
            attendance.checkIn = now;
            await attendance.save();
        }

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Clock in error:', error);
        res.status(500).json({ message: 'Server error during clock in' });
    }
};

// @desc    Clock out a teacher
// @route   POST /api/teacher-attendance/clock-out
// @access  Private
const clockOutTeacher = async (req, res) => {
    try {
        const { teacherId, academicYear } = req.body;
        const date = new Date().toISOString().split('T')[0];

        const attendance = await TeacherAttendance.findOneAndUpdate(
            { teacherId, date, academicYear },
            { checkOut: new Date() },
            { new: true }
        );

        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found for today' });
        }

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Clock out error:', error);
        res.status(500).json({ message: 'Server error during clock out' });
    }
};

export {
    saveTeacherAttendance,
    getTeacherAttendanceHistory,
    getTeacherAttendanceStats,
    clockInTeacher,
    clockOutTeacher,
    submitExcuse,
    handleExcuse
};
