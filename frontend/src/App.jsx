import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Store Pages
import Home from './pages/Home';
import Store from './pages/Store';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import UserProfile from './pages/user/UserProfile';
import UserOrders from './pages/user/UserOrders';
import UserPayments from './pages/user/UserPayments';
import UserTransactions from './pages/user/UserTransactions';
import Cart from './pages/Cart';
import OccasionBuilder from './pages/OccasionBuilder';
import OrderDetails from './pages/OrderDetails';
import OrderSuccess from './pages/OrderSuccess';
// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminPayments from './pages/admin/AdminPayments';
import AdminFeedbacks from './pages/admin/AdminFeedbacks';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOccasions from './pages/admin/AdminOccasions';
import AdminStock from './pages/admin/AdminStock';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <AuthProvider>
        <Toaster position="top-right" />
        <main className="flex-grow">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<UserDashboard />}>
              <Route index element={<UserProfile />} />
              <Route path="orders" element={<UserOrders />} />
              <Route path="payments" element={<UserPayments />} />
              <Route path="transactions" element={<UserTransactions />} />
            </Route>
            {/* Public Store Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/store" element={<Store />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<OrderDetails />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/occasions" element={<OccasionBuilder />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />

            {/* Admin Panel Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              {/* The index route renders when the URL is exactly "/admin" */}
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="feedbacks" element={<AdminFeedbacks />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="occasions" element={<AdminOccasions />} />
              <Route path="stock" element={<AdminStock />} />
            </Route>
          </Routes>
        </main>
      </AuthProvider>
    </div>
  );
}

export default App;
