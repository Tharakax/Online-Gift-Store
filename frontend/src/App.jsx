import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Store Pages
import Home from './pages/Home';
import Store from './pages/Store';
import ProductDetails from './pages/ProductDetails';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminPayments from './pages/admin/AdminPayments';
import AdminFeedbacks from './pages/admin/AdminFeedbacks';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Toaster position="top-right" />
      <main className="flex-grow">
        <Routes>
          {/* Public Store Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* Admin Panel Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            {/* The index route renders when the URL is exactly "/admin" */}
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="feedbacks" element={<AdminFeedbacks />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
