import React, { useEffect, useState, useContext, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import DashboardStats from '../components/DashboardStats';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Edit } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API, getAuthHeader, AuthContext } from '../App';

const Dashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [pregnancyWeek, setPregnancyWeek] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`, { headers: getAuthHeader() });
      setStats(response.data);
      setPregnancyWeek(response.data.pregnancy_week || '');
      setDueDate(response.data.due_date || '');
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    // Auto-open onboarding if pregnancy_week is not set
    if (stats && (!stats.pregnancy_week || stats.pregnancy_week === 0) && !showOnboarding) {
      setShowOnboarding(true);
    }
  }, [stats, showOnboarding]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const week = parseInt(pregnancyWeek);
      if (isNaN(week) || week < 1 || week > 40) {
        toast.error('Please enter a valid week (1-40)');
        setSaving(false);
        return;
      }
      const response = await axios.put(
        `${API}/auth/profile`,
        { pregnancy_week: week, due_date: dueDate || null },
        { headers: getAuthHeader() }
      );
      setUser(response.data);
      toast.success('Pregnancy info saved!');
      setShowOnboarding(false);
      fetchStats();
    } catch (error) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // Calculate due date automatically from week
  const calculateDueDate = (week) => {
    const weeksRemaining = 40 - week;
    const daysRemaining = weeksRemaining * 7;
    const due = new Date();
    due.setDate(due.getDate() + daysRemaining);
    return due.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical-blue"></div>
        </div>
      </DashboardLayout>
    );
  }

  const weekProgress = stats?.pregnancy_week || 0;
  const progressPercentage = (weekProgress / 40) * 100;

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="dashboard-page">
        {/* Onboarding Dialog */}
        <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-outfit text-2xl">
                {stats?.pregnancy_week ? 'Update Your Pregnancy Info' : 'Welcome! Tell us about your pregnancy'}
              </DialogTitle>
              <DialogDescription className="font-manrope">
                Help us personalize your experience with weekly tips and milestones.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-2 font-manrope">
                  Current Pregnancy Week (1-40)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="40"
                  placeholder="e.g., 12"
                  value={pregnancyWeek}
                  onChange={(e) => {
                    setPregnancyWeek(e.target.value);
                    const w = parseInt(e.target.value);
                    if (!isNaN(w) && w >= 1 && w <= 40 && !dueDate) {
                      setDueDate(calculateDueDate(w));
                    }
                  }}
                  className="rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue"
                  data-testid="onboarding-week-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-2 font-manrope">
                  Expected Due Date (optional)
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-xl border-[#D1E8FA] focus:ring-2 focus:ring-medical-blue"
                  data-testid="onboarding-due-date-input"
                />
                <p className="text-xs text-[#475569] mt-1 font-manrope">
                  Auto-calculated based on week. Adjust if needed.
                </p>
              </div>
              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="w-full bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl py-6 font-semibold"
                data-testid="onboarding-save-button"
              >
                {saving ? 'Saving...' : 'Save My Info'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Welcome Section */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">
              Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
            </h1>
            <p className="text-base text-[#475569] font-manrope">Track your pregnancy journey and access all your resources</p>
          </div>
          <Button
            onClick={() => setShowOnboarding(true)}
            variant="outline"
            className="border-medical-blue text-medical-blue hover:bg-medical-blue/10 rounded-xl"
            data-testid="edit-pregnancy-info-button"
          >
            <Edit className="h-4 w-4 mr-2" />
            Update Info
          </Button>
        </div>

        {/* Stats Grid */}
        <DashboardStats
          pregnancyWeek={weekProgress}
          totalEnrollments={stats?.total_enrollments || 0}
          completedCourses={stats?.completed_courses || 0}
          dueDate={stats?.due_date}
        />

        {/* Pregnancy Progress */}
        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Your Pregnancy Progress</CardTitle>
            <CardDescription className="font-manrope">Week {weekProgress} of 40</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="h-4" data-testid="pregnancy-progress-bar" />
            <p className="text-sm text-[#475569] mt-4 font-manrope">
              You're {progressPercentage.toFixed(0)}% through your pregnancy journey!
            </p>
          </CardContent>
        </Card>

        {/* Quick Tips */}
        <Card className="border-[#D1E8FA] shadow-sm bg-gradient-to-br from-medical-blue/5 to-medical-green/5">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Weekly Pregnancy Tip</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base text-[#1E293B] font-manrope leading-relaxed">
              {weekProgress < 13
                ? 'First trimester tip: Take prenatal vitamins daily and stay hydrated. Small frequent meals can help with morning sickness.'
                : weekProgress < 27
                ? 'Second trimester tip: This is often the most comfortable phase. Start gentle exercise and prepare your nursery.'
                : weekProgress < 40
                ? 'Third trimester tip: Practice breathing exercises, pack your hospital bag, and attend all prenatal appointments.'
                : 'Stay hydrated! Drinking plenty of water helps maintain amniotic fluid levels and supports your baby\'s development. Aim for 8-10 glasses per day.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
