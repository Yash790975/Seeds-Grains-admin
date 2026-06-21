// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminLayout from "./components/layout/AdminLayout";

import Login from "./components/auth/Login";
import ForgotPassword from "./components/auth/ForgotPassword";

import Dashboard from "./pages/Dashboard";
import ProductCategories from "./pages/ProductCategories";
import ProductTypes from "./pages/ProductTypes";
import Products from "./pages/Products";
import RequestQuotes from "./pages/RequestQuotes";
import BlogCategories from "./pages/BlogCategories";
import Blogs from "./pages/Blogs";
import TeamMembers from "./pages/TeamMembers";
import ContactUs from "./pages/ContactUs";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontSize: "14px" },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected admin panel */}
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/product-categories" element={<ProductCategories />} />
            <Route path="/product-types" element={<ProductTypes />} />
            <Route path="/products" element={<Products />} />
            <Route path="/request-quotes" element={<RequestQuotes />} />
            <Route path="/blog-categories" element={<BlogCategories />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/team-members" element={<TeamMembers />} />
            <Route path="/contact-us" element={<ContactUs />} />
            <Route path="/admins" element={<AdminUsers />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
