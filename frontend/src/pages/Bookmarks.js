import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { BookmarkCheck, Book, MessageSquare } from 'lucide-react';
import axios from 'axios';
import { API, getAuthHeader } from '../App';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookmarks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await axios.get(`${API}/bookmarks`, { headers: getAuthHeader() });
      setBookmarks(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = (bookmark) => {
    if (bookmark.content_type === 'course') {
      navigate(`/courses/${bookmark.content_id}`);
    } else if (bookmark.content_type === 'post') {
      navigate(`/community/${bookmark.content_id}`);
    }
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

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="bookmarks-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">My Bookmarks</h1>
          <p className="text-base text-[#475569] font-manrope">Your saved courses and community posts</p>
        </div>

        {bookmarks.length === 0 ? (
          <Card className="border-[#D1E8FA] shadow-sm">
            <CardContent className="p-12 text-center">
              <BookmarkCheck className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg text-[#475569] font-manrope">No bookmarks yet</p>
              <p className="text-sm text-[#475569] font-manrope mt-2">
                Save courses and posts by clicking the bookmark icon!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookmarks.map((b, i) => (
              <Card
                key={b.bookmark_id}
                className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all cursor-pointer"
                onClick={() => handleClick(b)}
                data-testid={`bookmark-${i}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-medical-green/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      {b.content_type === 'course' ? (
                        <Book className="h-5 w-5 text-medical-green" />
                      ) : (
                        <MessageSquare className="h-5 w-5 text-medical-green" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Badge className="bg-medical-blue mb-2 capitalize">{b.content_type}</Badge>
                      <h3 className="font-semibold text-[#1E293B] font-outfit truncate">{b.title}</h3>
                      <p className="text-xs text-[#475569] font-manrope mt-1">
                        Saved {new Date(b.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Bookmarks;
