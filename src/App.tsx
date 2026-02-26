import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";

import { PatientDashboard, PatientBookAppointment, PatientAppointments, PatientRecords, PatientReports, PatientPrescriptions, PatientProfile } from "@/pages/patient/PatientPages";
import { DoctorDashboard, DoctorAppointments, DoctorPatients, DoctorCreatePrescription, DoctorUploadReport, DoctorHistory, DoctorProfile } from "@/pages/doctor/DoctorPages";
import { PharmacistDashboard, PharmacistOrders, PharmacistProcessOrders, PharmacistMedications, PharmacistHistory, PharmacistProfile } from "@/pages/pharmacist/PharmacistPages";
import { AdminDashboard, AdminDoctors, AdminPatients, AdminPharmacists, AdminAppointments, AdminPrescriptions, AdminSettings, AdminSecurity } from "@/pages/admin/AdminPages";

function RedirectIfLoggedIn({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;
  return <>{children}</>;
}

const App = () => (
  <AuthProvider>
    <TooltipProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RedirectIfLoggedIn><LoginPage /></RedirectIfLoggedIn>} />
          <Route path="/signup" element={<RedirectIfLoggedIn><SignupPage /></RedirectIfLoggedIn>} />

          {/* Patient */}
          <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
          <Route path="/patient/book" element={<ProtectedRoute allowedRoles={['patient']}><PatientBookAppointment /></ProtectedRoute>} />
          <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><PatientAppointments /></ProtectedRoute>} />
          <Route path="/patient/records" element={<ProtectedRoute allowedRoles={['patient']}><PatientRecords /></ProtectedRoute>} />
          <Route path="/patient/reports" element={<ProtectedRoute allowedRoles={['patient']}><PatientReports /></ProtectedRoute>} />
          <Route path="/patient/prescriptions" element={<ProtectedRoute allowedRoles={['patient']}><PatientPrescriptions /></ProtectedRoute>} />
          <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['patient']}><PatientProfile /></ProtectedRoute>} />

          {/* Doctor */}
          <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
          <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPatients /></ProtectedRoute>} />
          <Route path="/doctor/prescriptions" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorCreatePrescription /></ProtectedRoute>} />
          <Route path="/doctor/upload-report" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorUploadReport /></ProtectedRoute>} />
          <Route path="/doctor/history" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorHistory /></ProtectedRoute>} />
          <Route path="/doctor/profile" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorProfile /></ProtectedRoute>} />

          {/* Pharmacist */}
          <Route path="/pharmacist/dashboard" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistDashboard /></ProtectedRoute>} />
          <Route path="/pharmacist/orders" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistOrders /></ProtectedRoute>} />
          <Route path="/pharmacist/process" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistProcessOrders /></ProtectedRoute>} />
          <Route path="/pharmacist/medications" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistMedications /></ProtectedRoute>} />
          <Route path="/pharmacist/history" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistHistory /></ProtectedRoute>} />
          <Route path="/pharmacist/profile" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistProfile /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/doctors" element={<ProtectedRoute allowedRoles={['admin']}><AdminDoctors /></ProtectedRoute>} />
          <Route path="/admin/patients" element={<ProtectedRoute allowedRoles={['admin']}><AdminPatients /></ProtectedRoute>} />
          <Route path="/admin/pharmacists" element={<ProtectedRoute allowedRoles={['admin']}><AdminPharmacists /></ProtectedRoute>} />
          <Route path="/admin/appointments" element={<ProtectedRoute allowedRoles={['admin']}><AdminAppointments /></ProtectedRoute>} />
          <Route path="/admin/prescriptions" element={<ProtectedRoute allowedRoles={['admin']}><AdminPrescriptions /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />
          <Route path="/admin/security" element={<ProtectedRoute allowedRoles={['admin']}><AdminSecurity /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </AuthProvider>
);

export default App;
