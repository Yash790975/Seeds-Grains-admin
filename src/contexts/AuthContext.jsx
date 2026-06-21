// src/contexts/AuthContext.jsx
// Manages the admin session for the panel.
// NOTE: the backend's /admin/login does NOT issue a JWT — it simply verifies
// credentials and returns the admin record. We treat the presence of a
// stored admin object as the "logged in" state. tokenHelper.setUser/getUser
// is used for persistence; tokenHelper.set/get is reserved for a real token
// if JWT auth is added to the backend later.

import React, { createContext, useContext, useState, useEffect } from "react";
import { AdminAPI } from "../api/admin";
import { tokenHelper, setUnauthorizedHandler } from "../api/fetchHelper";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
    // Wire up global 401 handling (relevant if JWT auth is added later)
    setUnauthorizedHandler(() => {
      tokenHelper.remove();
      setAdmin(null);
      setIsAuthenticated(false);
      window.location.href = "/login";
    });
  }, []);

  const checkAuthStatus = () => {
    try {
      const storedAdmin = tokenHelper.getUser();
      if (storedAdmin) {
        setAdmin(storedAdmin);
        setIsAuthenticated(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await AdminAPI.login(email, password);

      if (response.success && response.data) {
        setAdmin(response.data);
        setIsAuthenticated(true);
        tokenHelper.setUser(response.data);
        // Placeholder token marker so isLoggedIn() helpers behave consistently
        tokenHelper.set("session-active");
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, message: response.message || "Login failed" };
    } catch (error) {
      setIsLoading(false);
      return { success: false, message: error.message || "Invalid email or password" };
    }
  };

  const logout = () => {
    tokenHelper.remove();
    setAdmin(null);
    setIsAuthenticated(false);
  };

  const requestOTP = async (email) => {
    try {
      const response = await AdminAPI.requestOTP(email);
      return { success: response.success, message: response.message };
    } catch (error) {
      return { success: false, message: error.message || "Failed to send OTP" };
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const response = await AdminAPI.verifyOTP(email, otp);
      return { success: response.success, message: response.message };
    } catch (error) {
      return { success: false, message: error.message || "Invalid OTP" };
    }
  };

  const resetPassword = async (email, otp, newPassword) => {
    try {
      const response = await AdminAPI.changePassword(email, otp, newPassword);
      return { success: response.success, message: response.message };
    } catch (error) {
      return { success: false, message: error.message || "Failed to reset password" };
    }
  };

  const updateAdmin = (updatedAdmin) => {
    setAdmin(updatedAdmin);
    tokenHelper.setUser(updatedAdmin);
  };

  const value = {
    admin,
    isAuthenticated,
    isLoading,
    login,
    logout,
    requestOTP,
    verifyOTP,
    resetPassword,
    updateAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
