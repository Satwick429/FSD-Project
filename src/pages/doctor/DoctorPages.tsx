import { useState } from 'react';
import DashboardLayout from '@/layouts/DashboardLayout';
import StatCard from '@/components/StatCard';
import { StatusBadge } from '@/pages/patient/PatientPages';
import { useAuth } from '@/context/AuthContext';
import { getAppointments, saveAppointments, getPrescriptions, savePrescriptions, getLabReports, saveLabReports, getUsersByRole, generateId } from '@/utils/storage';
import { LayoutDashboard, Calendar, Users, FilePlus, Upload, History, UserCircle } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', to: '/doctor/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'My Appointments', to: '/doctor/appointments', icon: <Calendar size={18} /> },
  { label: 'Patient Records', to: '/doctor/patients', icon: <Users size={18} /> },
  { label: 'Create E-Prescription', to: '/doctor/prescriptions', icon: <FilePlus size={18} /> },
  { label: 'Upload Lab Report', to: '/doctor/upload-report', icon: <Upload size={18} /> },
  { label: 'Consultation History', to: '/doctor/history', icon: <History size={18} /> },
  { label: 'Profile', to: '/doctor/profile', icon: <UserCircle size={18} /> },
];

export function DoctorDashboard() {
  const { user } = useAuth();
  const appointments = getAppointments().filter(a => a.doctorId === user?.id);
  const prescriptions = getPrescriptions().filter(p => p.doctorId === user?.id);

  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Appointments" value={appointments.length} icon={<Calendar size={28} />} />
        <StatCard title="Scheduled" value={appointments.filter(a => a.status === 'Scheduled').length} icon={<Calendar size={28} />} />
        <StatCard title="Prescriptions Issued" value={prescriptions.length} icon={<FilePlus size={28} />} />
      </div>
    </DashboardLayout>
  );
}

export function DoctorAppointments() {
  const { user } = useAuth();
  const [refresh, setRefresh] = useState(0);
  const appointments = getAppointments().filter(a => a.doctorId === user?.id);

  const markCompleted = (id: string) => {
    const all = getAppointments();
    const idx = all.findIndex(a => a.id === id);
    if (idx >= 0) { all[idx].status = 'Completed'; saveAppointments(all); setRefresh(r => r + 1); }
  };

  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">My Appointments</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Patient</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Time</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Reason</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Action</th>
          </tr></thead>
          <tbody>
            {appointments.map(a => {
              const pat = getUsersByRole('patient').find(p => p.id === a.patientId);
              return (
                <tr key={a.id + refresh} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{pat?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{a.date}</td>
                  <td className="px-4 py-3 text-foreground">{a.time}</td>
                  <td className="px-4 py-3 text-foreground max-w-[150px] truncate">{a.reason}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">
                    {a.status === 'Scheduled' && (
                      <button onClick={() => markCompleted(a.id)} className="text-xs text-primary hover:underline">Mark Completed</button>
                    )}
                  </td>
                </tr>
              );
            })}
            {appointments.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No appointments</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function DoctorPatients() {
  const patients = getUsersByRole('patient');
  const prescriptions = getPrescriptions();
  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Patient Records</h1>
      <div className="space-y-4">
        {patients.map(p => {
          const pRx = prescriptions.filter(rx => rx.patientId === p.id);
          return (
            <div key={p.id} className="rounded-lg bg-card border border-border p-5">
              <p className="font-medium text-foreground">{p.name}</p>
              <p className="text-sm text-muted-foreground">{p.email}</p>
              <p className="text-xs text-muted-foreground mt-1">{pRx.length} prescription(s) on record</p>
            </div>
          );
        })}
        {patients.length === 0 && <p className="text-muted-foreground">No patients registered yet.</p>}
      </div>
    </DashboardLayout>
  );
}

export function DoctorCreatePrescription() {
  const { user } = useAuth();
  const patients = getUsersByRole('patient');
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState('');
  const [dosage, setDosage] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const all = getPrescriptions();
    all.push({ id: generateId(), doctorId: user.id, patientId, diagnosis, medicines, dosage, notes, status: 'Active', date: new Date().toISOString().split('T')[0] });
    savePrescriptions(all);
    setMsg('Prescription created successfully!');
    setPatientId(''); setDiagnosis(''); setMedicines(''); setDosage(''); setNotes('');
  };

  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Create E-Prescription</h1>
      <div className="max-w-lg rounded-lg bg-card border border-border p-6">
        {msg && <p className="mb-4 text-sm text-success bg-success/10 p-3 rounded-md">{msg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Select Patient</label>
            <select required value={patientId} onChange={e => setPatientId(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">Choose patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Diagnosis</label>
            <input type="text" required value={diagnosis} onChange={e => setDiagnosis(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Medicines</label>
            <input type="text" required value={medicines} onChange={e => setMedicines(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="e.g. Amoxicillin, Ibuprofen" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Dosage</label>
            <input type="text" required value={dosage} onChange={e => setDosage(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="e.g. 500mg twice daily" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <button type="submit" className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            Create Prescription
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export function DoctorUploadReport() {
  const { user } = useAuth();
  const patients = getUsersByRole('patient');
  const [patientId, setPatientId] = useState('');
  const [fileName, setFileName] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const all = getLabReports();
    all.push({ id: generateId(), doctorId: user.id, patientId, fileName, date: new Date().toISOString().split('T')[0] });
    saveLabReports(all);
    setMsg('Lab report uploaded successfully!');
    setPatientId(''); setFileName('');
  };

  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Upload Lab Report</h1>
      <div className="max-w-lg rounded-lg bg-card border border-border p-6">
        {msg && <p className="mb-4 text-sm text-success bg-success/10 p-3 rounded-md">{msg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Select Patient</label>
            <select required value={patientId} onChange={e => setPatientId(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">Choose patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">File Name (simulated)</label>
            <input type="text" required value={fileName} onChange={e => setFileName(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g. blood_test_report.pdf" />
          </div>
          <button type="submit" className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            Upload Report
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export function DoctorHistory() {
  const { user } = useAuth();
  const appointments = getAppointments().filter(a => a.doctorId === user?.id && a.status === 'Completed');
  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Consultation History</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Patient</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Reason</th>
          </tr></thead>
          <tbody>
            {appointments.map(a => {
              const pat = getUsersByRole('patient').find(p => p.id === a.patientId);
              return (
                <tr key={a.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{pat?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{a.date}</td>
                  <td className="px-4 py-3 text-foreground">{a.reason}</td>
                </tr>
              );
            })}
            {appointments.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">No completed consultations</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function DoctorProfile() {
  const { user } = useAuth();
  return (
    <DashboardLayout items={navItems} title="Doctor Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Profile</h1>
      <div className="max-w-md rounded-lg bg-card border border-border p-6 space-y-4">
        <div><p className="text-xs text-muted-foreground">Name</p><p className="text-foreground font-medium">{user?.name}</p></div>
        <div><p className="text-xs text-muted-foreground">Email</p><p className="text-foreground font-medium">{user?.email}</p></div>
        <div><p className="text-xs text-muted-foreground">Role</p><p className="text-foreground font-medium capitalize">{user?.role}</p></div>
      </div>
    </DashboardLayout>
  );
}
