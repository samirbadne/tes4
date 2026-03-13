
import mongoose from 'mongoose';
import AcademicYear from './models/AcademicYear.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkYears() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/school_system');
        const years = await AcademicYear.find({});
        console.log('Academic Years:', JSON.stringify(years, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
checkYears();
