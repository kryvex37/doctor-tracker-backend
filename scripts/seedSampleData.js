require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

const RESET = process.argv.includes('--reset');
const SEED_MARK = '__seed__';

const daysAgo = (n, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, (n * 7) % 60, 0, 0);
  return d;
};

const DOCTORS = [
  { name: 'Dr. Ayesha Rahman', specialization: 'Cardiology', hospital: 'United Hospital', phone: '+8801711234501', email: 'ayesha.rahman@careguidedb.com', verificationStatus: 'verified', licenseNumber: 'BMDC-10231', verificationNotes: 'Verified by admin on registration.' },
  { name: 'Dr. Tanvir Ahmed', specialization: 'Neurology', hospital: 'Square Hospital', phone: '+8801711234502', email: 'tanvir.ahmed@careguidedb.com', verificationStatus: 'verified', licenseNumber: 'BMDC-10232', verificationNotes: 'License cross-checked.' },
  { name: 'Dr. Farhana Islam', specialization: 'Orthopedics', hospital: 'Evercare Hospital', phone: '+8801711234503', email: 'farhana.islam@careguidedb.com', verificationStatus: 'pending', licenseNumber: 'BMDC-10233', verificationNotes: 'Awaiting BMDC verification.' },
  { name: 'Dr. Imran Khan', specialization: 'Pediatrics', hospital: 'Dhaka Shishu Hospital', phone: '+8801711234504', email: 'imran.khan@careguidedb.com', verificationStatus: 'verified', licenseNumber: 'BMDC-10234', verificationNotes: 'Verified credentials.' },
  { name: 'Dr. Nusrat Jahan', specialization: 'Dermatology', hospital: 'Skin Care BD', phone: '+8801711234505', email: 'nusrat.jahan@careguidedb.com', verificationStatus: 'unverified', licenseNumber: '', verificationNotes: '' },
  { name: 'Dr. Kamal Hossain', specialization: 'Psychiatry', hospital: 'PIMS Hospital', phone: '+8801711234506', email: 'kamal.hossain@careguidedb.com', verificationStatus: 'verified', licenseNumber: 'BMDC-10236', verificationNotes: 'Verified by admin.' },
  { name: 'Dr. Sadia Afrin', specialization: 'General Medicine', hospital: 'Apollo Hospital', phone: '+8801711234507', email: 'sadia.afrin@careguidedb.com', verificationStatus: 'pending', licenseNumber: 'BMDC-10237', verificationNotes: 'Pending review of documents.' },
  { name: 'Dr. Mehedi Hasan', specialization: 'Internal Medicine', hospital: 'United Hospital', phone: '+8801711234508', email: 'mehedi.hasan@careguidedb.com', verificationStatus: 'verified', licenseNumber: 'BMDC-10238', verificationNotes: 'Verified specialist.' },
];

const SURGERIES = [342, 218, 517, 164, 88, 143, 276, 398];
const PRIOR_WORK = [
  { organization: 'National Heart Foundation', role: 'Consultant Cardiologist', period: '2016 - 2020', notes: 'Led interventional cardiology unit.' },
  { organization: 'Dhaka Medical College Hospital', role: 'Registrar, Neurology', period: '2014 - 2018', notes: 'Stroke and epilepsy care.' },
  { organization: 'Chittagong Medical Center', role: 'Orthopedic Surgeon', period: '2012 - 2019', notes: 'Joint replacement specialist.' },
  { organization: 'Shishu Hospital', role: 'Senior Pediatrician', period: '2015 - 2021', notes: 'Neonatal and pediatric care.' },
  { organization: 'BSRC Hospital', role: 'Dermatology Consultant', period: '2017 - 2022', notes: 'Clinical dermatology focus.' },
  { organization: 'National Institute of Mental Health', role: 'Consultant Psychiatrist', period: '2013 - 2020', notes: 'Mood and anxiety disorders.' },
  { organization: 'Bangabandhu Sheikh Mujib Medical University', role: 'Medical Officer', period: '2011 - 2016', notes: 'Internal medicine training.' },
  { organization: 'Dhaka Hospital', role: 'Senior Physician', period: '2010 - 2019', notes: 'General and internal medicine.' },
];

DOCTORS.forEach((d, i) => {
  d.surgeriesCount = SURGERIES[i % SURGERIES.length];
  d.previousWorkHistory = [PRIOR_WORK[i % PRIOR_WORK.length]];
  d.previousWorkSummary = `${d.previousWorkHistory[0].role} at ${d.previousWorkHistory[0].organization} (${d.previousWorkHistory[0].period}).`;
});

const PATIENTS = [
  { name: 'Rahul Das', condition: 'Hypertension', age: 54, notes: 'Routine follow-up, BP monitored.', doctor: 0, days: 1 },
  { name: 'Momena Begum', condition: 'Arrhythmia', age: 61, notes: 'ECG done, medication adjusted.', doctor: 0, days: 3 },
  { name: 'Shahriar Kabir', condition: 'Chest pain evaluation', age: 47, notes: 'Stress test scheduled.', doctor: 0, days: 8 },
  { name: 'Priyanka Saha', condition: 'Migraine', age: 29, notes: 'Started preventive therapy.', doctor: 1, days: 0 },
  { name: 'Arif Chowdhury', condition: 'Epilepsy', age: 33, notes: 'Dose review, seizure-free 3 months.', doctor: 1, days: 2 },
  { name: 'Nabil Ahmed', condition: 'Post-stroke rehab', age: 66, notes: 'Physiotherapy ongoing.', doctor: 1, days: 12 },
  { name: 'Tariq Mahmood', condition: 'Fractured femur', age: 38, notes: 'Post-op review, healing well.', doctor: 2, days: 0 },
  { name: 'Sanjida Noor', condition: 'Knee osteoarthritis', age: 58, notes: 'Physiotherapy advised.', doctor: 2, days: 5 },
  { name: 'Rizwan Ali', condition: 'Disc prolapse', age: 41, notes: 'MRI reviewed.', doctor: 2, days: 20 },
  { name: 'Baby Zara', condition: 'Acute bronchitis', age: 4, notes: 'Nebulizer prescribed.', doctor: 3, days: 0 },
  { name: 'Baby Rafi', condition: 'Growth monitoring', age: 2, notes: 'Vaccination up to date.', doctor: 3, days: 1 },
  { name: 'Sadia Islam', condition: 'Measles', age: 6, notes: 'Supportive care.', doctor: 3, days: 4 },
  { name: 'Farah Naz', condition: 'Eczema', age: 26, notes: 'Topical steroid started.', doctor: 4, days: 2 },
  { name: 'Hasan Mahmud', condition: 'Acne vulgaris', age: 22, notes: 'Topical retinoid advised.', doctor: 4, days: 9 },
  { name: 'Rumana Akter', condition: 'Anxiety disorder', age: 35, notes: 'Counselling and SSRI started.', doctor: 5, days: 1 },
  { name: 'Jahangir Alam', condition: 'Depression', age: 44, notes: 'Follow-up in 2 weeks.', doctor: 5, days: 6 },
  { name: 'Kawsar Mia', condition: 'Type 2 diabetes', age: 52, notes: 'HbA1c reviewed, metformin continued.', doctor: 6, days: 0 },
  { name: 'Rehana Parvin', condition: 'Thyroid disorder', age: 39, notes: 'TSH monitored.', doctor: 7, days: 3 },
  { name: 'Anisur Rahman', condition: 'GERD', age: 48, notes: 'Endoscopy advised.', doctor: 7, days: 15 },
  { name: 'Maliha Khan', condition: 'Iron deficiency anemia', age: 31, notes: 'Iron supplements started.', doctor: 7, days: 25 },
];

async function seed() {
  await connectDB();

  if (RESET) {
    await Patient.deleteMany({});
    await Doctor.deleteMany({});
    console.log('Reset: cleared all doctors and patients.');
  } else {
    await Patient.deleteMany({ notes: SEED_MARK });
  }

  const doctorDocs = [];
  for (let i = 0; i < DOCTORS.length; i += 1) {
    const d = DOCTORS[i];
    const createdAt = daysAgo(7 + i * 3, 9);
    const payload = {
      ...d,
      isVerified: d.verificationStatus === 'verified',
      verifiedAt: d.verificationStatus === 'verified' ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    };
    const existing = await Doctor.findOne({ email: d.email });
    if (existing) {
      Object.assign(existing, payload);
      await existing.save();
      doctorDocs.push(existing);
    } else {
      const created = await Doctor.create(payload);
      doctorDocs.push(created);
    }
  }
  console.log(`Doctors ready: ${doctorDocs.length}`);

  const patientDocs = PATIENTS.map((p) => ({
    name: p.name,
    condition: p.condition,
    age: p.age,
    notes: `${p.notes} ${SEED_MARK}`,
    doctorId: doctorDocs[p.doctor]._id,
    createdAt: daysAgo(p.days, 11),
    updatedAt: daysAgo(p.days, 11),
  }));

  await Patient.insertMany(patientDocs);
  console.log(`Patients inserted: ${patientDocs.length}`);

  const totals = {
    doctors: await Doctor.countDocuments(),
    patients: await Patient.countDocuments(),
  };
  console.log('Totals:', totals);

  await mongoose.connection.close();
  console.log('Seed complete.');
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  try {
    await mongoose.connection.close();
  } catch {
    /* ignore */
  }
  process.exit(1);
});