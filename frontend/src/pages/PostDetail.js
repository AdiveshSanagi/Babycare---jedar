import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import axios from 'axios';
import { API, getAuthHeader } from '../App';

const PostDetail = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [content, setContent] = useState('');

  useEffect(() => {
    fetchPostData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const fetchPostData = async () => {
    try {
      const repliesRes = await axios.get(`${API}/community/posts/${postId}/replies`);
      setReplies(repliesRes.data);
    } catch (error) {
      console.error('Failed to fetch post data:', error);
    }
  };

  const handleReply = async (parentReplyId = null) => {
    try {
      await axios.post(`${API}/community/posts/${postId}/replies?content=${content}&parent_reply_id=${parentReplyId || ''}`, {}, { headers: getAuthHeader() });
      toast.success('Reply posted!');
      setContent('');
      fetchPostData();
    } catch (error) {
      toast.error('Failed to post reply');
    }
  };

  const renderReplies = (parentId = null, depth = 0) => {
    return replies
      .filter(reply => reply.parent_reply_id === parentId)
      .map((reply, index) => (
        <div key={reply.reply_id} style={{ marginLeft: `${depth * 24}px` }} className="border-l-2 border-medical-blue/30 pl-4 py-3" data-testid={`reply-${index}`}>
          <p className="font-semibold text-sm text-[#1E293B] font-outfit">{reply.user_name}</p>
          <p className="text-sm text-[#475569] font-manrope my-2">{reply.content}</p>
          {renderReplies(reply.reply_id, depth + 1)}
        </div>
      ));
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6" data-testid="post-detail-page">
        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Discussion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>{renderReplies()}</div>
            <Textarea
              placeholder="Write a reply..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="rounded-xl"
              data-testid="reply-input"
            />
            <Button onClick={() => handleReply()} className="bg-medical-blue hover:bg-[#256BB3] rounded-xl" data-testid="submit-reply-button">
              Post Reply
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PostDetail;
