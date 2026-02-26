import { useState } from 'react';
import DashboardLayout from '@/layouts/DashboardLayout';
import StatCard from '@/components/StatCard';
import { StatusBadge } from '@/pages/patient/PatientPages';
import { getUsers, saveUsers, getAppointments, getPrescriptions, getUsersByRole, isAdminAccount } from '@/utils/storage';
import { LayoutDashboard, Users, Stethoscope, UserCheck, Calendar, Pill, Settings, Shield } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Manage Doctors', to: '/admin/doctors', icon: <Stethoscope size={18} /> },
  { label: 'Manage Patients', to: '/admin/patients', icon: <Users size={18} /> },
  { label: 'Manage Pharmacists', to: '/admin/pharmacists', icon: <UserCheck size={18} /> },
  { label: 'Appointments Overview', to: '/admin/appointments', icon: <Calendar size={18} /> },
  { label: 'Prescription Logs', to: '/admin/prescriptions', icon: <Pill size={18} /> },
  { label: 'System Settings', to: '/admin/settings', icon: <Settings size={18} /> },
  { label: 'Security Logs', to: '/admin/security', icon: <Shield size={18} /> },
];

export function AdminDashboard() {
  const users = getUsers();
  const appointments = getAppointments();
  const prescriptions = getPrescriptions();

  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={users.length} icon={<Users size={28} />} />
        <StatCard title="Doctors" value={getUsersByRole('doctor').length} icon={<Stethoscope size={28} />} />
        <StatCard title="Appointments" value={appointments.length} icon={<Calendar size={28} />} />
        <StatCard title="Prescriptions" value={prescriptions.length} icon={<Pill size={28} />} />
      </div>
    </DashboardLayout>
  );
}

function UserManagementTable({ role }: { role: string }) {
  const [refresh, setRefresh] = useState(0);
  const users = getUsersByRole(role);

  const toggleStatus = (id: string) => {
    if (isAdminAccount(id)) return;
    const all = getUsers();
    const idx = all.findIndex(u => u.id === id);
    if (idx >= 0) {
      all[idx].status = all[idx].status === 'active' ? 'suspended' : 'active';
      saveUsers(all);
      setRefresh(r => r + 1);
    }
  };

  return (
    <div className="rounded-lg bg-card border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-border bg-secondary">
          <th className="px-4 py-3 text-left text-muted-foreground font-medium">Name</th>
          <th className="px-4 py-3 text-left text-muted-foreground font-medium">Email</th>
          <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
          <th className="px-4 py-3 text-left text-muted-foreground font-medium">Action</th>
        </tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id + refresh} className="border-b border-border last:border-0">
              <td className="px-4 py-3 text-foreground">{u.name}</td>
              <td className="px-4 py-3 text-foreground">{u.email}</td>
              <td className="px-4 py-3">
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${u.status === 'active' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>
                  {u.status}
                </span>
              </td>
              <td className="px-4 py-3">
                {!isAdminAccount(u.id) && (
                  <button onClick={() => toggleStatus(u.id)} className="text-xs text-primary hover:underline">
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No {role}s registered</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function AdminDoctors() {
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Manage Doctors</h1>
      <UserManagementTable role="doctor" />
    </DashboardLayout>
  );
}

export function AdminPatients() {
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Manage Patients</h1>
      <UserManagementTable role="patient" />
    </DashboardLayout>
  );
}

export function AdminPharmacists() {
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Manage Pharmacists</h1>
      <UserManagementTable role="pharmacist" />
    </DashboardLayout>
  );
}

export function AdminAppointments() {
  const appointments = getAppointments();
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Appointments Overview</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Patient</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Doctor</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
          </tr></thead>
          <tbody>
            {appointments.map(a => {
              const pat = getUsersByRole('patient').find(p => p.id === a.patientId);
              const doc = getUsersByRole('doctor').find(d => d.id === a.doctorId);
              return (
                <tr key={a.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{pat?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{doc?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{a.date}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              );
            })}
            {appointments.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No appointments</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function AdminPrescriptions() {
  const prescriptions = getPrescriptions();
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Prescription Logs</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Patient</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Doctor</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Diagnosis</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Date</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
          </tr></thead>
          <tbody>
            {prescriptions.map(p => {
              const pat = getUsersByRole('patient').find(u => u.id === p.patientId);
              const doc = getUsersByRole('doctor').find(u => u.id === p.doctorId);
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{pat?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{doc?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-foreground">{p.diagnosis}</td>
                  <td className="px-4 py-3 text-foreground">{p.date}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              );
            })}
            {prescriptions.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No prescriptions</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function AdminSettings() {
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">System Settings</h1>
      <div className="max-w-lg rounded-lg bg-card border border-border p-6 space-y-4">
        <div><p className="text-sm text-muted-foreground">Application</p><p className="text-foreground font-medium">Virtual Medical Appointment & E-Prescription System</p></div>
        <div><p className="text-sm text-muted-foreground">Version</p><p className="text-foreground font-medium">1.0.0</p></div>
        <div><p className="text-sm text-muted-foreground">Storage</p><p className="text-foreground font-medium">LocalStorage (Frontend Prototype)</p></div>
      </div>
    </DashboardLayout>
  );
}

export function AdminSecurity() {
  return (
    <DashboardLayout items={navItems} title="Admin Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Security Logs</h1>
      <div className="rounded-lg bg-card border border-border p-6">
        <p className="text-muted-foreground text-sm">Security logging is simulated in this prototype. In production, this would display login attempts, failed authentications, and suspicious activities.</p>
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="inline-block h-2 w-2 rounded-full bg-success"></span>
            <span className="text-foreground">System initialized — Admin account seeded</span>
            <span className="text-muted-foreground ml-auto text-xs">System</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="inline-block h-2 w-2 rounded-full bg-success"></span>
            <span className="text-foreground">LocalStorage data integrity — OK</span>
            <span className="text-muted-foreground ml-auto text-xs">System</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
