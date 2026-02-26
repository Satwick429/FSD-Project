export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'patient' | 'doctor' | 'pharmacist' | 'admin';
  status: 'active' | 'suspended';
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  reason: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface Prescription {
  id: string;
  doctorId: string;
  patientId: string;
  diagnosis: string;
  medicines: string;
  dosage: string;
  notes: string;
  status: 'Active' | 'Completed';
  date: string;
}

export interface LabReport {
  id: string;
  doctorId: string;
  patientId: string;
  fileName: string;
  date: string;
}

export interface Order {
  id: string;
  prescriptionId: string;
  pharmacistId: string;
  status: 'Processing' | 'Dispensed' | 'Delivered';
}
