import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { MessageSquare, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API, getAuthHeader } from '../App';
import BookmarkButton from '../components/BookmarkButton';

const Community = () => {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API}/community/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    try {
      await axios.post(`${API}/community/posts?title=${title}&content=${content}&category=${category}`, {}, { headers: getAuthHeader() });
      toast.success('Post created!');
      setTitle('');
      setContent('');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to create post');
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
      <div className="space-y-8" data-testid="community-page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Community</h1>
            <p className="text-base text-[#475569] font-manrope">Connect with other mothers</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl" data-testid="create-post-button">
                Create Post
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-outfit">Create New Post</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Post title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl"
                  data-testid="post-title-input"
                />
                <Textarea
                  placeholder="What's on your mind?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[150px] rounded-xl"
                  data-testid="post-content-input"
                />
                <Button onClick={handleCreatePost} className="w-full bg-medical-blue hover:bg-[#256BB3] rounded-xl" data-testid="submit-post-button">
                  Post
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {posts.map((post, index) => (
            <Card
              key={post.post_id}
              className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
              onClick={() => navigate(`/community/${post.post_id}`)}
              data-testid={`post-card-${index}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-medical-blue font-semibold uppercase tracking-wide">{post.category}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#475569]">{new Date(post.created_at).toLocaleDateString()}</span>
                    <div onClick={(e) => e.stopPropagation()}>
                      <BookmarkButton contentType="post" contentId={post.post_id} title={post.title} testId={`bookmark-post-${index}`} />
                    </div>
                  </div>
                </div>
                <CardTitle className="font-outfit text-xl">{post.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base text-[#475569] font-manrope mb-4">{post.content.substring(0, 200)}...</p>
                <div className="flex items-center space-x-4 text-sm text-[#475569]">
                  <span className="font-semibold text-[#1E293B]">By {post.user_name}</span>
                  <div className="flex items-center space-x-1">
                    <MessageSquare className="h-4 w-4" />
                    <span>{post.replies_count}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Community;
