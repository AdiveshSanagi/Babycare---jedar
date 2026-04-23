import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Baby } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API, AuthContext } from '../App';

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const getErrorMessage = (error, fallback) => {
    if (error.response?.data?.detail) return error.response.data.detail;
    if (error.response?.data?.message) return error.response.data.message;
    if (error.code === 'ERR_NETWORK') return 'Cannot reach backend server. Check backend is running.';
    return fallback;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/register`, formData);
      localStorage.setItem('access_token', response.data.token);
      setUser(response.data.user);
      toast.success('Welcome to Empowered Pregnancy!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-medical-lightbg flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-[#D1E8FA] shadow-lg">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-medical-blue rounded-2xl flex items-center justify-center">
              <Baby className="h-10 w-10 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-outfit font-bold text-[#1E293B]" data-testid="register-title">
            Create Account
          </CardTitle>
          <CardDescription className="text-base font-manrope">
            Begin your empowered pregnancy journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1E293B] mb-2 font-manrope">Full Name</label>
              <Input
                type="text"
                placeholder="Jane Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue focus:border-transparent"
                data-testid="register-name-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1E293B] mb-2 font-manrope">Email</label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue focus:border-transparent"
                data-testid="register-email-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1E293B] mb-2 font-manrope">Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue focus:border-transparent"
                data-testid="register-password-input"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl py-6 font-semibold transition-all duration-300"
              data-testid="register-submit-button"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-[#475569] font-manrope">
              Already have an account?{' '}
              <Link to="/login" className="text-medical-blue font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;