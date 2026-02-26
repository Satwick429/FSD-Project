import { useState } from 'react';
import DashboardLayout from '@/layouts/DashboardLayout';
import StatCard from '@/components/StatCard';
import { useAuth } from '@/context/AuthContext';
import { getAppointments, getPrescriptions, getLabReports, getUsersByRole, saveAppointments, generateId } from '@/utils/storage';
import { LayoutDashboard, CalendarPlus, Calendar, FileText, FlaskConical, Pill, UserCircle } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', to: '/patient/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Book Appointment', to: '/patient/book', icon: <CalendarPlus size={18} /> },
  { label: 'My Appointments', to: '/patient/appointments', icon: <Calendar size={18} /> },
  { label: 'Medical Records', to: '/patient/records', icon: <FileText size={18} /> },
  { label: 'Lab Reports', to: '/patient/reports', icon: <FlaskConical size={18} /> },
  { label: 'E-Prescriptions', to: '/patient/prescriptions', icon: <Pill size={18} /> },
  { label: 'Profile', to: '/patient/profile', icon: <UserCircle size={18} /> },
];

export function PatientDashboard() {
  const { user } = useAuth();
  const appointments = getAppointments().filter(a => a.patientId === user?.id);
  const prescriptions = getPrescriptions().filter(p => p.patientId === user?.id);
  const reports = getLabReports().filter(r => r.patientId === user?.id);

  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Appointments" value={appointments.length} icon={<Calendar size={28} />} />
        <StatCard title="Active Prescriptions" value={prescriptions.filter(p => p.status === 'Active').length} icon={<Pill size={28} />} />
        <StatCard title="Lab Reports" value={reports.length} icon={<FlaskConical size={28} />} />
      </div>
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Appointments</h2>
        <div className="rounded-lg bg-card border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-secondary">
              <th className="px-4 py-3 text-left text-muted-foreground font-medium">Doctor</th>
              <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
              <th className="px-4 py-3 text-left text-muted-foreground font-medium">Time</th>
              <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
            </tr></thead>
            <tbody>
              {appointments.slice(-5).reverse().map(a => {
                const doc = getUsersByRole('doctor').find(d => d.id === a.doctorId);
                return (
                  <tr key={a.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-foreground">{doc?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-foreground">{a.date}</td>
                    <td className="px-4 py-3 text-foreground">{a.time}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                );
              })}
              {appointments.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No appointments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function PatientBookAppointment() {
  const { user } = useAuth();
  const doctors = getUsersByRole('doctor').filter(d => d.status === 'active');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const appts = getAppointments();
    appts.push({ id: generateId(), patientId: user.id, doctorId, date, time, reason, status: 'Scheduled' });
    saveAppointments(appts);
    setMsg('Appointment booked successfully!');
    setDoctorId(''); setDate(''); setTime(''); setReason('');
  };

  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Book Appointment</h1>
      <div className="max-w-lg rounded-lg bg-card border border-border p-6">
        {msg && <p className="mb-4 text-sm text-success bg-success/10 p-3 rounded-md">{msg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Select Doctor</label>
            <select required value={doctorId} onChange={e => setDoctorId(e.target.value)}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">Choose a doctor</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            {doctors.length === 0 && <p className="text-xs text-muted-foreground mt-1">No doctors available. Register a doctor account first.</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Date</label>
              <input type="date" required value={date} onChange={e => setDate(e.target.value)}
                className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Time</label>
              <input type="time" required value={time} onChange={e => setTime(e.target.value)}
                className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Reason</label>
            <textarea required value={reason} onChange={e => setReason(e.target.value)} rows={3}
              className="w-full rounded-md bg-secondary border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Describe your symptoms or reason" />
          </div>
          <button type="submit" className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            Book Appointment
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export function PatientAppointments() {
  const { user } = useAuth();
  const appointments = getAppointments().filter(a => a.patientId === user?.id);

  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">My Appointments</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Doctor</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Time</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Reason</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
          </tr></thead>
          <tbody>
            {appointments.map(a => {
              const doc = getUsersByRole('doctor').find(d => d.id === a.doctorId);
              return (
                <tr key={a.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{doc?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{a.date}</td>
                  <td className="px-4 py-3 text-foreground">{a.time}</td>
                  <td className="px-4 py-3 text-foreground max-w-[200px] truncate">{a.reason}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              );
            })}
            {appointments.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No appointments</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function PatientRecords() {
  const { user } = useAuth();
  const prescriptions = getPrescriptions().filter(p => p.patientId === user?.id);
  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Medical Records</h1>
      <div className="space-y-4">
        {prescriptions.map(p => (
          <div key={p.id} className="rounded-lg bg-card border border-border p-5">
            <p className="text-foreground font-medium">Diagnosis: {p.diagnosis}</p>
            <p className="text-sm text-muted-foreground mt-1">Medicines: {p.medicines} | Dosage: {p.dosage}</p>
            <p className="text-sm text-muted-foreground">Notes: {p.notes}</p>
            <p className="text-xs text-muted-foreground mt-2">Date: {p.date}</p>
          </div>
        ))}
        {prescriptions.length === 0 && <p className="text-muted-foreground">No medical records found.</p>}
      </div>
    </DashboardLayout>
  );
}

export function PatientReports() {
  const { user } = useAuth();
  const reports = getLabReports().filter(r => r.patientId === user?.id);
  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Lab Reports</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">File Name</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Doctor</th>
          </tr></thead>
          <tbody>
            {reports.map(r => {
              const doc = getUsersByRole('doctor').find(d => d.id === r.doctorId);
              return (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{r.fileName}</td>
                  <td className="px-4 py-3 text-foreground">{r.date}</td>
                  <td className="px-4 py-3 text-foreground">{doc?.name || 'N/A'}</td>
                </tr>
              );
            })}
            {reports.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">No lab reports</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function PatientPrescriptions() {
  const { user } = useAuth();
  const prescriptions = getPrescriptions().filter(p => p.patientId === user?.id);
  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">E-Prescriptions</h1>
      <div className="space-y-4">
        {prescriptions.map(p => {
          const doc = getUsersByRole('doctor').find(d => d.id === p.doctorId);
          return (
            <div key={p.id} className="rounded-lg bg-card border border-border p-5">
              <div className="flex items-center justify-between">
                <p className="font-medium text-foreground">{p.diagnosis}</p>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-sm text-muted-foreground mt-2">Medicines: {p.medicines}</p>
              <p className="text-sm text-muted-foreground">Dosage: {p.dosage}</p>
              <p className="text-sm text-muted-foreground">Notes: {p.notes}</p>
              <p className="text-xs text-muted-foreground mt-2">Prescribed by: {doc?.name || 'N/A'} • {p.date}</p>
            </div>
          );
        })}
        {prescriptions.length === 0 && <p className="text-muted-foreground">No prescriptions found.</p>}
      </div>
    </DashboardLayout>
  );
}

export function PatientProfile() {
  const { user } = useAuth();
  return (
    <DashboardLayout items={navItems} title="Patient Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Profile</h1>
      <div className="max-w-md rounded-lg bg-card border border-border p-6 space-y-4">
        <ProfileField label="Name" value={user?.name} />
        <ProfileField label="Email" value={user?.email} />
        <ProfileField label="Role" value={user?.role} />
        <ProfileField label="Status" value={user?.status} />
      </div>
    </DashboardLayout>
  );
}

function ProfileField({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-foreground font-medium capitalize">{value || 'N/A'}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Scheduled: 'bg-primary/20 text-primary',
    Completed: 'bg-success/20 text-success',
    Cancelled: 'bg-destructive/20 text-destructive',
    Active: 'bg-primary/20 text-primary',
    Processing: 'bg-warning/20 text-warning',
    Dispensed: 'bg-primary/20 text-primary',
    Delivered: 'bg-success/20 text-success',
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-secondary text-muted-foreground'}`}>
      {status}
    </span>
  );
}

export { StatusBadge };
