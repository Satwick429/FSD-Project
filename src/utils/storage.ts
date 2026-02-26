import { User, Appointment, Prescription, LabReport, Order } from '@/types';

const ADMIN_ACCOUNT: User = {
  id: 'admin-001',
  name: 'Admin Lahari',
  email: 'bobbililahari25@gmail.com',
  password: 'admin-lahari@123',
  role: 'admin',
  status: 'active',
};

function seed() {
  if (!localStorage.getItem('vma_seeded')) {
    localStorage.setItem('vma_users', JSON.stringify([ADMIN_ACCOUNT]));
    localStorage.setItem('vma_appointments', JSON.stringify([]));
    localStorage.setItem('vma_prescriptions', JSON.stringify([]));
    localStorage.setItem('vma_labreports', JSON.stringify([]));
    localStorage.setItem('vma_orders', JSON.stringify([]));
    localStorage.setItem('vma_seeded', 'true');
  }
  // Always ensure admin exists
  const users = getUsers();
  if (!users.find(u => u.id === ADMIN_ACCOUNT.id)) {
    users.push(ADMIN_ACCOUNT);
    localStorage.setItem('vma_users', JSON.stringify(users));
  }
}

seed();

function get<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}
function set<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Users
export function getUsers(): User[] { return get<User>('vma_users'); }
export function saveUsers(u: User[]) { set('vma_users', u); }
export function getUserById(id: string) { return getUsers().find(u => u.id === id); }
export function getUsersByRole(role: string) { return getUsers().filter(u => u.role === role); }
export function isAdminAccount(id: string) { return id === ADMIN_ACCOUNT.id; }

// Appointments
export function getAppointments(): Appointment[] { return get<Appointment>('vma_appointments'); }
export function saveAppointments(a: Appointment[]) { set('vma_appointments', a); }

// Prescriptions
export function getPrescriptions(): Prescription[] { return get<Prescription>('vma_prescriptions'); }
export function savePrescriptions(p: Prescription[]) { set('vma_prescriptions', p); }

// Lab Reports
export function getLabReports(): LabReport[] { return get<LabReport>('vma_labreports'); }
export function saveLabReports(r: LabReport[]) { set('vma_labreports', r); }

// Orders
export function getOrders(): Order[] { return get<Order>('vma_orders'); }
export function saveOrders(o: Order[]) { set('vma_orders', o); }

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
