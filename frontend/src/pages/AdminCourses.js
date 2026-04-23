import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { API, getAuthHeader } from '../App';
import { adminNavigation } from '../adminNavigation';

const initialForm = {
  title: '',
  description: '',
  content: '',
  category: '',
  duration: '',
  price: '0',
  is_free: true,
  image_url: ''
};

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API}/admin/courses`, { headers: getAuthHeader() });
      setCourses(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price || '0') };
      if (editingCourseId) {
        await axios.put(`${API}/admin/courses/${editingCourseId}`, payload, { headers: getAuthHeader() });
        toast.success('Course updated');
      } else {
        await axios.post(`${API}/admin/courses`, payload, { headers: getAuthHeader() });
        toast.success('Course created');
      }
      setForm(initialForm);
      setEditingCourseId(null);
      fetchCourses();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (courseId) => {
    try {
      await axios.delete(`${API}/admin/courses/${courseId}`, { headers: getAuthHeader() });
      toast.success('Course deleted');
      setCourses((prev) => prev.filter((course) => course.course_id !== courseId));
    } catch (error) {
      toast.error('Failed to delete course');
    }
  };

  const handleEdit = (course) => {
    setEditingCourseId(course.course_id);
    setForm({
      title: course.title || '',
      description: course.description || '',
      content: course.content || '',
      category: course.category || '',
      duration: course.duration || '',
      price: String(course.price ?? 0),
      is_free: Boolean(course.is_free),
      image_url: course.image_url || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingCourseId(null);
    setForm(initialForm);
  };

  const categories = ['all', ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))];
  const filteredCourses = courses.filter((course) => {
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || (course.title || '').toLowerCase().includes(q) || (course.description || '').toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginatedCourses = filteredCourses.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <DashboardLayout navigation={adminNavigation} showChatbot={false}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Courses</h1>
          <p className="text-base text-[#475569] font-manrope">Create and manage platform courses.</p>
        </div>

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">{editingCourseId ? 'Edit Course' : 'Create Course'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              <Input placeholder="Duration (e.g. 2 hours)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} required />
              <Input placeholder="Price" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <Input placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              <Input placeholder="Image URL (optional)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              <div className="md:col-span-2">
                <textarea
                  className="w-full rounded-xl border border-[#D1E8FA] p-3 font-manrope"
                  rows={4}
                  placeholder="Course content"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  required
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-manrope text-[#1E293B]">
                <input
                  type="checkbox"
                  checked={form.is_free}
                  onChange={(e) => setForm({ ...form, is_free: e.target.checked })}
                />
                Free course
              </label>
              <div className="md:col-span-2">
                <Button type="submit" disabled={saving} className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl">
                  {saving ? 'Saving...' : editingCourseId ? 'Update Course' : 'Create Course'}
                </Button>
                {editingCourseId ? (
                  <Button type="button" variant="outline" className="ml-2 rounded-xl" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">All Courses</CardTitle>
            <CardDescription className="font-manrope">Total: {filteredCourses.length}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col md:flex-row gap-3">
              <Input
                placeholder="Search by title or description"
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
            ) : paginatedCourses.length ? (
              <div className="space-y-3">
                {paginatedCourses.map((course) => (
                  <div key={course.course_id} className="rounded-xl border border-[#D1E8FA] p-4 bg-white flex items-start justify-between gap-4">
                    <div>
                      <p className="font-outfit text-[#1E293B]">{course.title}</p>
                      <p className="text-sm text-[#475569] font-manrope">{course.category} • {course.duration}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => handleEdit(course)}>Edit</Button>
                      <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDelete(course.course_id)}>
                        Delete
                      </Button>
                    </div>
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
              <p className="text-sm text-[#475569] font-manrope">No courses found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminCourses;
