import React, { useState, useEffect, useCallback } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API, getAuthHeader } from '../App';

const BookmarkButton = ({ contentType, contentId, title, testId }) => {
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(false);

  const checkBookmark = useCallback(async () => {
    try {
      const res = await axios.get(
        `${API}/bookmarks/check?content_type=${contentType}&content_id=${contentId}`,
        { headers: getAuthHeader() }
      );
      setBookmarked(res.data.bookmarked);
    } catch (e) {
      console.error('Failed to check bookmark:', e);
    }
  }, [contentType, contentId]);

  useEffect(() => {
    checkBookmark();
  }, [checkBookmark]);

  const toggleBookmark = async (e) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    try {
      if (bookmarked) {
        await axios.delete(
          `${API}/bookmarks?content_type=${contentType}&content_id=${contentId}`,
          { headers: getAuthHeader() }
        );
        setBookmarked(false);
        toast.success('Bookmark removed');
      } else {
        await axios.post(
          `${API}/bookmarks?content_type=${contentType}&content_id=${contentId}&title=${encodeURIComponent(title)}`,
          {},
          { headers: getAuthHeader() }
        );
        setBookmarked(true);
        toast.success('Bookmarked!');
      }
    } catch (e) {
      toast.error('Failed to update bookmark');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleBookmark}
      disabled={loading}
      className="p-2 rounded-xl hover:bg-medical-blue/10 transition-colors disabled:opacity-50"
      title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
      data-testid={testId || `bookmark-${contentType}-${contentId}`}
    >
      {bookmarked ? (
        <BookmarkCheck className="h-5 w-5 text-medical-green fill-medical-green" />
      ) : (
        <Bookmark className="h-5 w-5 text-medical-blue" />
      )}
    </button>
  );
};

export default BookmarkButton;
