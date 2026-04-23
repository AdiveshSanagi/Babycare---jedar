import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminCourses from './pages/AdminCourses';
import AdminPosts from './pages/AdminPosts';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Community from './pages/Community';
import PostDetail from './pages/PostDetail';
import PregnancyJourney from './pages/PregnancyJourney';
import HealthWellness from './pages/HealthWellness';
import ParentingPrep from './pages/ParentingPrep';
import Resources from './pages/Resources';
import About from './pages/About';
import PaymentSuccess from './pages/PaymentSuccess';
import Bookmarks from './pages/Bookmarks';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://127.0.0.1:8000';
export const API = `${BACKEND_URL}/api`;

// Configure axios to send cookies with every request (httpOnly cookie auth)
axios.defaults.withCredentials = true;

// Get authorization header with JWT token from localStorage
export const getAuthHeader = () => {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Set up axios interceptor to automatically include Authorization header
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const AuthContext = React.createContext({
  user: null,
  setUser: () => {},
  logout: () => {}
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === 'admin';
  const homeRoute = isAdmin ? '/admin/dashboard' : '/dashboard';

  useEffect(() => {
    // Check if token exists in localStorage and verify it's still valid
    const token = localStorage.getItem('access_token');
    if (token) {
      // Try to verify the token by fetching the current user
      axios.get(`${API}/auth/me`, { headers: getAuthHeader() })
        .then(res => {
          setUser(res.data);
          setLoading(false);
        })
        .catch(() => {
          // Token is invalid or expired, clear it
          localStorage.removeItem('access_token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
    } catch (e) {
      console.error('Logout failed:', e);
    }
    localStorage.removeItem('access_token');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-medical-lightbg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical-blue mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={!user ? <LandingPage /> : <Navigate to={homeRoute} />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to={homeRoute} />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to={homeRoute} />} />
          <Route path="/admin/login" element={!user ? <AdminLogin /> : <Navigate to={homeRoute} />} />
          
          <Route path="/dashboard" element={user && !isAdmin ? <Dashboard /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/courses" element={user && !isAdmin ? <Courses /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/courses/:courseId" element={user && !isAdmin ? <CourseDetail /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/community" element={user && !isAdmin ? <Community /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/community/:postId" element={user && !isAdmin ? <PostDetail /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/pregnancy-journey" element={user && !isAdmin ? <PregnancyJourney /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/health-wellness" element={user && !isAdmin ? <HealthWellness /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/parenting-prep" element={user && !isAdmin ? <ParentingPrep /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/resources" element={user && !isAdmin ? <Resources /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/about" element={user && !isAdmin ? <About /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/bookmarks" element={user && !isAdmin ? <Bookmarks /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/payment-success" element={user && !isAdmin ? <PaymentSuccess /> : <Navigate to={user ? homeRoute : "/login"} />} />
          <Route path="/admin/dashboard" element={isAdmin ? <AdminDashboard /> : <Navigate to={user ? homeRoute : "/admin/login"} />} />
          <Route path="/admin/users" element={isAdmin ? <AdminUsers /> : <Navigate to={user ? homeRoute : "/admin/login"} />} />
          <Route path="/admin/courses" element={isAdmin ? <AdminCourses /> : <Navigate to={user ? homeRoute : "/admin/login"} />} />
          <Route path="/admin/posts" element={isAdmin ? <AdminPosts /> : <Navigate to={user ? homeRoute : "/admin/login"} />} />
        </Routes>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
