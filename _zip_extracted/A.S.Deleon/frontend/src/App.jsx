import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// ---- Public / auth pages ----
import Welcome   from './pages/Welcome'
import Login     from './pages/Login'
import Signup    from './pages/Signup'
import VerifyOtp from './pages/VerifyOtp'

// ---- Employee pages ----
import QrCode     from './pages/employee/QrCode'
import EmpAttend  from './pages/employee/Attendance'
import Deduction  from './pages/employee/Deduction'

// ---- Owner pages ----
import OwnerAttendance    from './pages/owner/Attendance'
import ScanAttendance     from './pages/owner/ScanAttendance'
import EmployeePayroll    from './pages/owner/EmployeePayroll'
import TransactionStatus  from './pages/owner/TransactionStatus'
import SalesReport        from './pages/owner/SalesReport'
import CustomerOrders     from './pages/owner/CustomerOrders'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ---- Public ---- */}
                <Route path="/"           element={<Welcome />} />
                <Route path="/login"      element={<Login />} />
                <Route path="/signup"     element={<Signup />} />
                <Route path="/verify-otp" element={<VerifyOtp />} />

                {/* ---- Employee ---- */}
                <Route path="/employee/qr"         element={<QrCode />} />
                <Route path="/employee/attendance"  element={<EmpAttend />} />
                <Route path="/employee/deduction"   element={<Deduction />} />

                {/* ---- Owner ---- */}
                <Route path="/owner/dashboard"           element={<div style={{ padding: 40 }}>Owner dashboard – coming soon.</div>} />
                <Route path="/owner/customer-orders"     element={<CustomerOrders />} />
                <Route path="/owner/transaction-status"  element={<TransactionStatus />} />
                <Route path="/owner/sales-reports"       element={<SalesReport />} />
                <Route path="/owner/employee-payroll"    element={<EmployeePayroll />} />
                <Route path="/owner/attendance"          element={<OwnerAttendance />} />
                <Route path="/owner/scan-attendance"     element={<ScanAttendance />} />

                {/* ---- Fallback ---- */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}
