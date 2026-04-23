import React, { useEffect, useState } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { API, getAuthHeader } from '../App';
import { adminNavigation } from '../adminNavigation';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 8;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`${API}/admin/users`, { headers: getAuthHeader() });
        setUsers(response.data || []);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (user.name || '').toLowerCase().includes(q) || (user.email || '').toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <DashboardLayout navigation={adminNavigation} showChatbot={false}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Users</h1>
          <p className="text-base text-[#475569] font-manrope">Manage and monitor registered users.</p>
        </div>

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">All Users</CardTitle>
            <CardDescription className="font-manrope">Total: {filteredUsers.length}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <Input
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            {loading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-blue"></div>
            ) : paginatedUsers.length ? (
              <div className="space-y-3">
                {paginatedUsers.map((user) => (
                  <div key={user.user_id} className="rounded-xl border border-[#D1E8FA] p-4 bg-white">
                    <p className="font-outfit text-[#1E293B]">{user.name}</p>
                    <p className="text-sm text-[#475569] font-manrope">{user.email}</p>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-[#475569] font-manrope">Page {safePage} of {totalPages}</p>
                  <div className="flex gap-2">
                    <Button variant="outline" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                    <Button variant="outline" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#475569] font-manrope">No users found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminUsers;
