import { useState } from 'react';
import DashboardLayout from '@/layouts/DashboardLayout';
import StatCard from '@/components/StatCard';
import { StatusBadge } from '@/pages/patient/PatientPages';
import { useAuth } from '@/context/AuthContext';
import { getPrescriptions, getOrders, saveOrders, getUsersByRole, generateId } from '@/utils/storage';
import { LayoutDashboard, Pill, Package, Database, History, UserCircle } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', to: '/pharmacist/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'E-Prescription Orders', to: '/pharmacist/orders', icon: <Pill size={18} /> },
  { label: 'Process Orders', to: '/pharmacist/process', icon: <Package size={18} /> },
  { label: 'Medication Database', to: '/pharmacist/medications', icon: <Database size={18} /> },
  { label: 'Order History', to: '/pharmacist/history', icon: <History size={18} /> },
  { label: 'Profile', to: '/pharmacist/profile', icon: <UserCircle size={18} /> },
];

export function PharmacistDashboard() {
  const orders = getOrders();
  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Pending Orders" value={orders.filter(o => o.status === 'Processing').length} icon={<Package size={28} />} />
        <StatCard title="Dispensed" value={orders.filter(o => o.status === 'Dispensed').length} icon={<Pill size={28} />} />
        <StatCard title="Delivered" value={orders.filter(o => o.status === 'Delivered').length} icon={<Package size={28} />} />
      </div>
    </DashboardLayout>
  );
}

export function PharmacistOrders() {
  const { user } = useAuth();
  const prescriptions = getPrescriptions();
  const orders = getOrders();
  const [msg, setMsg] = useState('');

  const createOrder = (prescriptionId: string) => {
    if (!user) return;
    const all = getOrders();
    if (all.find(o => o.prescriptionId === prescriptionId)) { setMsg('Order already exists for this prescription.'); return; }
    all.push({ id: generateId(), prescriptionId, pharmacistId: user.id, status: 'Processing' });
    saveOrders(all);
    setMsg('Order created!');
  };

  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">E-Prescription Orders</h1>
      {msg && <p className="mb-4 text-sm text-success bg-success/10 p-3 rounded-md">{msg}</p>}
      <div className="space-y-4">
        {prescriptions.map(p => {
          const pat = getUsersByRole('patient').find(u => u.id === p.patientId);
          const doc = getUsersByRole('doctor').find(u => u.id === p.doctorId);
          const hasOrder = orders.find(o => o.prescriptionId === p.id);
          return (
            <div key={p.id} className="rounded-lg bg-card border border-border p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{p.diagnosis}</p>
                  <p className="text-sm text-muted-foreground">Patient: {pat?.name} • Dr. {doc?.name}</p>
                  <p className="text-sm text-muted-foreground">Medicines: {p.medicines} | Dosage: {p.dosage}</p>
                </div>
                {hasOrder ? <StatusBadge status={hasOrder.status} /> : (
                  <button onClick={() => createOrder(p.id)} className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90">
                    Create Order
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {prescriptions.length === 0 && <p className="text-muted-foreground">No prescriptions available.</p>}
      </div>
    </DashboardLayout>
  );
}

export function PharmacistProcessOrders() {
  const [refresh, setRefresh] = useState(0);
  const orders = getOrders().filter(o => o.status !== 'Delivered');

  const updateStatus = (id: string, status: 'Dispensed' | 'Delivered') => {
    const all = getOrders();
    const idx = all.findIndex(o => o.id === id);
    if (idx >= 0) { all[idx].status = status; saveOrders(all); setRefresh(r => r + 1); }
  };

  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Process Orders</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Order ID</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Prescription ID</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id + refresh} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground font-mono text-xs">{o.id}</td>
                <td className="px-4 py-3 text-foreground font-mono text-xs">{o.prescriptionId}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 space-x-2">
                  {o.status === 'Processing' && <button onClick={() => updateStatus(o.id, 'Dispensed')} className="text-xs text-primary hover:underline">Dispense</button>}
                  {o.status === 'Dispensed' && <button onClick={() => updateStatus(o.id, 'Delivered')} className="text-xs text-primary hover:underline">Mark Delivered</button>}
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No pending orders</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function PharmacistMedications() {
  const medications = [
    { name: 'Amoxicillin', category: 'Antibiotic', form: 'Capsule' },
    { name: 'Ibuprofen', category: 'NSAID', form: 'Tablet' },
    { name: 'Metformin', category: 'Antidiabetic', form: 'Tablet' },
    { name: 'Lisinopril', category: 'ACE Inhibitor', form: 'Tablet' },
    { name: 'Omeprazole', category: 'Proton Pump Inhibitor', form: 'Capsule' },
    { name: 'Cetirizine', category: 'Antihistamine', form: 'Tablet' },
  ];
  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Medication Database</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Name</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Category</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Form</th>
          </tr></thead>
          <tbody>
            {medications.map(m => (
              <tr key={m.name} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground">{m.name}</td>
                <td className="px-4 py-3 text-foreground">{m.category}</td>
                <td className="px-4 py-3 text-foreground">{m.form}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function PharmacistHistory() {
  const orders = getOrders().filter(o => o.status === 'Delivered');
  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Order History</h1>
      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary">
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Order ID</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Prescription ID</th>
            <th className="px-4 py-3 text-left text-muted-foreground font-medium">Status</th>
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground font-mono text-xs">{o.id}</td>
                <td className="px-4 py-3 text-foreground font-mono text-xs">{o.prescriptionId}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">No delivered orders</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function PharmacistProfile() {
  const { user } = useAuth();
  return (
    <DashboardLayout items={navItems} title="Pharmacist Panel">
      <h1 className="text-2xl font-bold text-foreground mb-6">Profile</h1>
      <div className="max-w-md rounded-lg bg-card border border-border p-6 space-y-4">
        <div><p className="text-xs text-muted-foreground">Name</p><p className="text-foreground font-medium">{user?.name}</p></div>
        <div><p className="text-xs text-muted-foreground">Email</p><p className="text-foreground font-medium">{user?.email}</p></div>
        <div><p className="text-xs text-muted-foreground">Role</p><p className="text-foreground font-medium capitalize">{user?.role}</p></div>
      </div>
    </DashboardLayout>
  );
}
