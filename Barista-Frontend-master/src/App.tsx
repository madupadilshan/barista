import React from 'react';
import './App.css';
import DashboardLayout from './Components/layouts/DashboardLayout';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Customers from './pages/Customers';
import Items from './pages/Items';
import Dashboard from './pages/Dashboard';
import Signup from './pages/auth/Signup';
import Login from './pages/auth/Login';
import OrderDetails from './pages/OrderDetails';
import Orders from './pages/Orders';
import UserProfile from './pages/UserProfile';
import { useSelector } from 'react-redux';
import { RootState } from './store/store';
import CustomerDashboard from './pages/CustomerDashboard';

function App() {
  const { isAuthenticated, role } = useSelector((state: RootState) => state.auth);

  return (
    <>
      <Router>
        <Routes>
          <Route path="/signup" element={isAuthenticated ? <Navigate to="/" /> : <Signup />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />

          {/* Protected Routes using DashboardLayout */}
          <Route element={<DashboardLayout />}>
            {/* Conditional dashboard based on role */}
            <Route path="/" element={isAuthenticated ? (role === 'barista' ? <Dashboard /> : <CustomerDashboard />) : <Navigate to="/login" />} />
            
            {/* Barista-only routes */}
            {role === 'barista' && (
              <>
                <Route path="/customers" element={isAuthenticated ? <Customers /> : <Navigate to="/login" />} />
                <Route path="/items" element={isAuthenticated ? <Items /> : <Navigate to="/login" />} />
              </>
            )}

            {/* Common routes for both roles */}
            <Route path="/orders" element={isAuthenticated ? <Orders /> : <Navigate to="/login" />} />
            <Route path="/order-details" element={isAuthenticated ? <OrderDetails /> : <Navigate to="/login" />} />
            <Route path="/profile" element={isAuthenticated ? <UserProfile /> : <Navigate to="/login" />} />
          </Route>

          {/* Fallback for unmatched routes */}
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </Router>
    </>
  );
}

export default App;