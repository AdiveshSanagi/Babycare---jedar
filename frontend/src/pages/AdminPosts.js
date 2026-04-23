import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { API, getAuthHeader } from '../App';
import { adminNavigation } from '../adminNavigation';

const AdminPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${API}/admin/posts`, { headers: getAuthHeader() });
        setPosts(response.data || []);
      } catch (error) {
        toast.error('Failed to fetch posts');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = async (postId) => {
    try {
      await axios.delete(`${API}/admin/posts/${postId}`, { headers: getAuthHeader() });
      setPosts((prev) => prev.filter((post) => post.post_id !== postId));
      toast.success('Post removed');
    } catch (error) {
      toast.error('Failed to remove post');
    }
  };

  const categories = ['all', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))];
  const filteredPosts = posts.filter((post) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.user_name || '').toLowerCase().includes(q) ||
      (post.content || '').toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'all' || post.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginatedPosts = filteredPosts.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <DashboardLayout navigation={adminNavigation} showChatbot={false}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Posts</h1>
          <p className="text-base text-[#475569] font-manrope">Moderate community posts.</p>
        </div>

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Community Posts</CardTitle>
            <CardDescription className="font-manrope">Total: {filteredPosts.length}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col md:flex-row gap-3">
              <Input
                placeholder="Search title, author, or content"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              <select
                className="rounded-xl border border-[#D1E8FA] px-3 py-2 font-manrope bg-white"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
            {loading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-blue"></div>
            ) : paginatedPosts.length ? (
              <div className="space-y-3">
                {paginatedPosts.map((post) => (
                  <div key={post.post_id} className="rounded-xl border border-[#D1E8FA] p-4 bg-white flex items-start justify-between gap-4">
                    <div>
                      <p className="font-outfit text-[#1E293B]">{post.title}</p>
                      <p className="text-sm text-[#475569] font-manrope">{post.user_name} • {post.category}</p>
                      <p className="text-sm text-[#475569] font-manrope mt-1">{post.content}</p>
                    </div>
                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDelete(post.post_id)}>
                      Remove
                    </Button>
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
              <p className="text-sm text-[#475569] font-manrope">No posts found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminPosts;
