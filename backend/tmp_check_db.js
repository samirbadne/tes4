import mongoose from 'mongoose';
import dotenv from 'dotenv';
import AttendanceConfig from './models/AttendanceConfig.js';
import TeacherAttendance from './models/TeacherAttendance.js';

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/school');
        console.log('Connected to MongoDB');

        const configs = await AttendanceConfig.find({});
        console.log('Attendance Configs:', JSON.stringify(configs, null, 2));

        const recentAttendance = await TeacherAttendance.find({}).sort({ createdAt: -1 }).limit(5);
        console.log('Recent Attendance Records:', JSON.stringify(recentAttendance, null, 2));

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

run();
