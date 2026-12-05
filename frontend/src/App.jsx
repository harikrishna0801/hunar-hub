import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { DEMO_MODE } from './api/demo';
import ProtectedRoute from './components/common/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public
import Home from './pages/public/Home';
import Explore from './pages/public/Explore';
import Categories from './pages/public/Categories';
import Entrepreneurs from './pages/public/Entrepreneurs';
import EntrepreneurProfile from './pages/public/EntrepreneurProfile';
import ProductDetail from './pages/public/ProductDetail';
import About from './pages/public/About';

// Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer
import CustomerDashboard from './pages/customer/CustomerDashboard';
import Cart from './pages/customer/Cart';
import Orders from './pages/customer/Orders';
import CustomerServiceRequests from './pages/customer/ServiceRequests';
import RequestService from './pages/customer/RequestService';
import MyReviews from './pages/customer/MyReviews';
import LeaveReview from './pages/customer/LeaveReview';
import Settings from './pages/customer/Settings';
import FileComplaint from './pages/customer/FileComplaint';
import MyComplaints from './pages/customer/MyComplaints';

// Entrepreneur
import EntrepreneurDashboard from './pages/entrepreneur/EntrepreneurDashboard';
import MyServices from './pages/entrepreneur/MyServices';
import MyProducts from './pages/entrepreneur/MyProducts';
import EntrepreneurRequests from './pages/entrepreneur/EntrepreneurRequests';
import EntrepreneurOrders from './pages/entrepreneur/EntrepreneurOrders';
import EntrepreneurProfilePage from './pages/entrepreneur/EntrepreneurProfile';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminEntrepreneurs from './pages/admin/AdminEntrepreneurs';
import AdminCategories from './pages/admin/AdminCategories';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminOrders from './pages/admin/AdminOrders';
import AdminServiceRequests from './pages/admin/AdminServiceRequests';
import AdminReviews from './pages/admin/AdminReviews';

const C = (allowedRoles, Page) => (
  <ProtectedRoute allowedRoles={allowedRoles}>
    <DashboardLayout><Page /></DashboardLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3500, style: { fontSize: '13px', borderRadius: '2px', fontFamily: 'inherit' } }} />
        {DEMO_MODE && (
          <div role="status" className="px-4 py-2 text-center text-xs sm:text-sm text-amber-950 bg-amber-100 border-b border-amber-200">
            Demo mode: sign-in, registration, and marketplace data are simulated in this browser. No real accounts or database records are created.
          </div>
        )}
        <Routes>
          {/* Public */}
          <Route path="/"               element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/explore"        element={<PublicLayout><Explore /></PublicLayout>} />
          <Route path="/categories"     element={<PublicLayout><Categories /></PublicLayout>} />
          <Route path="/entrepreneurs"  element={<PublicLayout><Entrepreneurs /></PublicLayout>} />
          <Route path="/entrepreneurs/:id" element={<PublicLayout><EntrepreneurProfile /></PublicLayout>} />
          <Route path="/products/:id"   element={<PublicLayout><ProductDetail /></PublicLayout>} />
          <Route path="/about"          element={<PublicLayout><About /></PublicLayout>} />

          {/* Auth */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer */}
          <Route path="/customer/dashboard"    element={C(['customer'], CustomerDashboard)} />
          <Route path="/customer/cart"         element={C(['customer'], Cart)} />
          <Route path="/customer/orders"       element={C(['customer'], Orders)} />
          <Route path="/customer/requests"     element={C(['customer'], CustomerServiceRequests)} />
          <Route path="/customer/request/:serviceId" element={C(['customer'], RequestService)} />
          <Route path="/customer/reviews"      element={C(['customer'], MyReviews)} />
          <Route path="/customer/review"       element={C(['customer'], LeaveReview)} />
          <Route path="/customer/complaints"   element={C(['customer'], MyComplaints)} />
          <Route path="/customer/complaints/new" element={C(['customer'], FileComplaint)} />
          <Route path="/customer/settings"     element={C(['customer'], Settings)} />

          {/* Entrepreneur */}
          <Route path="/entrepreneur/dashboard" element={C(['entrepreneur'], EntrepreneurDashboard)} />
          <Route path="/entrepreneur/services"  element={C(['entrepreneur'], MyServices)} />
          <Route path="/entrepreneur/products"  element={C(['entrepreneur'], MyProducts)} />
          <Route path="/entrepreneur/requests"  element={C(['entrepreneur'], EntrepreneurRequests)} />
          <Route path="/entrepreneur/orders"    element={C(['entrepreneur'], EntrepreneurOrders)} />
          <Route path="/entrepreneur/profile"   element={C(['entrepreneur'], EntrepreneurProfilePage)} />
          <Route path="/entrepreneur/settings"  element={C(['entrepreneur'], Settings)} />

          {/* Admin */}
          <Route path="/admin"                  element={C(['admin'], AdminDashboard)} />
          <Route path="/admin/users"            element={C(['admin'], AdminUsers)} />
          <Route path="/admin/entrepreneurs"    element={C(['admin'], AdminEntrepreneurs)} />
          <Route path="/admin/categories"       element={C(['admin'], AdminCategories)} />
          <Route path="/admin/orders"           element={C(['admin'], AdminOrders)} />
          <Route path="/admin/service-requests" element={C(['admin'], AdminServiceRequests)} />
          <Route path="/admin/reviews"          element={C(['admin'], AdminReviews)} />
          <Route path="/admin/complaints"       element={C(['admin'], AdminComplaints)} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
