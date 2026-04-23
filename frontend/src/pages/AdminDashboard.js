import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Users, BookOpen, GraduationCap, MessageCircle, Bell } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { API, getAuthHeader } from '../App';
import { adminNavigation } from '../adminNavigation';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/stats`, { headers: getAuthHeader() });
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  const summaryCards = [
    { title: 'Total Users', value: stats?.total_users ?? 0, icon: Users },
    { title: 'Total Courses', value: stats?.total_courses ?? 0, icon: BookOpen },
    { title: 'Enrollments', value: stats?.total_enrollments ?? 0, icon: GraduationCap },
    { title: 'Community Posts', value: stats?.total_posts ?? 0, icon: MessageCircle },
    { title: 'Notifications', value: stats?.total_notifications ?? 0, icon: Bell }
  ];

  if (loading) {
    return (
      <DashboardLayout navigation={adminNavigation} showChatbot={false}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical-blue"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout navigation={adminNavigation} showChatbot={false}>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">
            Admin Dashboard
          </h1>
          <p className="text-base text-[#475569] font-manrope">
            Welcome, {stats?.admin_name || 'Admin'}. Here is your platform overview.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.title} className="border-[#D1E8FA] shadow-sm">
                <CardHeader className="pb-2">
                  <CardDescription className="font-manrope">{card.title}</CardDescription>
                  <CardTitle className="text-3xl font-outfit">{card.value}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Icon className="h-5 w-5 text-medical-blue" />
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Recent Users</CardTitle>
            <CardDescription className="font-manrope">Latest registered user accounts</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recent_users?.length ? (
              <div className="space-y-3">
                {stats.recent_users.map((user) => (
                  <div key={user.user_id} className="rounded-xl border border-[#D1E8FA] p-4 bg-white">
                    <p className="font-outfit text-[#1E293B]">{user.name}</p>
                    <p className="text-sm text-[#475569] font-manrope">{user.email}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#475569] font-manrope">No users found yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
