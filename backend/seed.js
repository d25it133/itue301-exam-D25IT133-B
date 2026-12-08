require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const DOCTORS_SEED = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Iyer',
    specialization: 'General Medicine',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Desai',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: false,
  },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is required in backend/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  for (const docData of DOCTORS_SEED) {
    await Doctor.findOneAndUpdate(
      { name: docData.name, specialization: docData.specialization },
      { $setOnInsert: docData },
      { upsert: true, new: true }
    );
  }

  const doctorPassword = await bcrypt.hash('Doctor@123', 10);
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.in' },
    {
      $setOnInsert: {
        name: 'Dr. Ananya Sharma',
        email: 'doctor@medislot.in',
        password: doctorPassword,
        phone: '9876543210',
        role: 'doctor',
      },
    },
    { upsert: true, new: true }
  );

  const patientPassword = await bcrypt.hash('Patient@123', 10);
  await User.findOneAndUpdate(
    { email: 'patient@medislot.in' },
    {
      $setOnInsert: {
        name: 'Aarav Mehta',
        email: 'patient@medislot.in',
        password: patientPassword,
        phone: '9876501234',
        role: 'patient',
      },
    },
    { upsert: true, new: true }
  );

  console.log('Seed completed: doctors, doctor account, and patient account ensured.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
