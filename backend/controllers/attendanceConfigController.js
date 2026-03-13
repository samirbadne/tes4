import AttendanceConfig from '../models/AttendanceConfig.js';

// @desc    Get attendance config
// @route   GET /api/attendance-config
// @access  Private
export const getConfig = async (req, res) => {
    try {
        const config = await AttendanceConfig.findOne({ type: 'teacher', isActive: true });
        if (!config) {
            return res.json({
                startTime: '07:30',
                lateTime: '08:00',
                absentTime: '09:00'
            });
        }
        res.json(config);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update attendance config
// @route   POST /api/attendance-config
// @access  Private/Admin
export const updateConfig = async (req, res) => {
    try {
        const { startTime, lateTime, absentTime } = req.body;

        let config = await AttendanceConfig.findOne({ type: 'teacher' });

        if (config) {
            config.startTime = startTime;
            config.lateTime = lateTime;
            config.absentTime = absentTime;
            await config.save();
        } else {
            config = await AttendanceConfig.create({
                type: 'teacher',
                startTime,
                lateTime,
                absentTime
            });
        }

        res.json(config);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
