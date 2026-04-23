import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Clock, Star, DollarSign, Award, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API, getAuthHeader } from '../App';
import BookmarkButton from '../components/BookmarkButton';
import CourseContent from '../components/CourseContent';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchCourseData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setNotFound(false);
      const [courseRes, enrollmentRes, reviewsRes] = await Promise.all([
        axios.get(`${API}/courses/${courseId}`),
        axios.get(`${API}/courses/${courseId}/enrollment`, { headers: getAuthHeader() }).catch(() => ({ data: null })),
        axios.get(`${API}/courses/${courseId}/reviews`)
      ]);
      setCourse(courseRes.data);
      setEnrollment(enrollmentRes.data);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Failed to fetch course data:', error);
      if (error.response?.status === 404) {
        setNotFound(true);
      }
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!course.is_free) {
      const origin = window.location.origin;
      try {
        const response = await axios.post(
          `${API}/payments/create-checkout`,
          { course_id: courseId, origin_url: origin },
          { headers: getAuthHeader() }
        );
        window.location.href = response.data.url;
      } catch (error) {
        toast.error('Failed to create checkout session');
      }
    } else {
      try {
        await axios.post(`${API}/courses/${courseId}/enroll`, {}, { headers: getAuthHeader() });
        toast.success('Successfully enrolled!');
        fetchCourseData();
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Enrollment failed');
      }
    }
  };

  const handleComplete = async () => {
    try {
      await axios.put(`${API}/courses/${courseId}/complete`, {}, { headers: getAuthHeader() });
      toast.success('Course completed! Certificate available.');
      fetchCourseData();
    } catch (error) {
      toast.error('Failed to mark as complete');
    }
  };

  const handleReviewSubmit = async () => {
    try {
      await axios.post(`${API}/courses/${courseId}/reviews?rating=${rating}&comment=${comment}`, {}, { headers: getAuthHeader() });
      toast.success('Review submitted!');
      setComment('');
      fetchCourseData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit review');
    }
  };

  const downloadCertificate = async () => {
    try {
      const response = await axios.get(`${API}/certificates/${courseId}`, {
        headers: getAuthHeader(),
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificate_${course.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download certificate');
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

  if (notFound || !course) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <Card className="border-[#D1E8FA] shadow-sm">
            <CardHeader>
              <CardTitle className="font-outfit text-2xl">Course not available</CardTitle>
              <CardDescription className="font-manrope">
                The selected course could not be loaded. It may have been removed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate('/courses')} className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl">
                Back to Courses
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8" data-testid="course-detail-page">
        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between mb-4">
              <Badge className={course.is_free ? 'bg-medical-green' : 'bg-medical-blue'}>
                {course.is_free ? 'Free' : 'Premium'}
              </Badge>
              <div className="flex items-center gap-2">
                {enrollment?.completed && (
                  <Badge className="bg-yellow-500"><Award className="h-4 w-4 mr-1" />Completed</Badge>
                )}
                <BookmarkButton contentType="course" contentId={courseId} title={course.title} testId="course-detail-bookmark" />
              </div>
            </div>
            <CardTitle className="font-outfit text-3xl">{course.title}</CardTitle>
            <CardDescription className="font-manrope text-base mt-2">{course.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <CourseContent course={course} />

            {!enrollment && (
              <Button
                onClick={handleEnroll}
                size="lg"
                className="w-full bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl py-6 font-semibold"
                data-testid="enroll-button"
              >
                {course.is_free ? 'Enroll Now - Free' : `Enroll Now - $${course.price}`}
              </Button>
            )}

            {enrollment && !enrollment.completed && (
              <Button
                onClick={handleComplete}
                size="lg"
                className="w-full bg-medical-green hover:bg-[#48B877] text-white rounded-xl py-6 font-semibold"
                data-testid="complete-button"
              >
                <CheckCircle className="mr-2" />Mark as Complete
              </Button>
            )}

            {enrollment?.completed && (
              <Button
                onClick={downloadCertificate}
                size="lg"
                variant="outline"
                className="w-full border-medical-blue text-medical-blue hover:bg-medical-blue/10 rounded-xl py-6 font-semibold"
                data-testid="download-certificate-button"
              >
                <Award className="mr-2" />Download Certificate
              </Button>
            )}
          </CardContent>
        </Card>

        {enrollment?.completed && (
          <Card className="border-[#D1E8FA] shadow-sm">
            <CardHeader>
              <CardTitle className="font-outfit text-2xl">Write a Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 font-manrope">Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className={`text-2xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                      data-testid={`rating-star-${star}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 font-manrope">Comment</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="min-h-[100px] rounded-xl border-[#D1E8FA]"
                  data-testid="review-comment-input"
                />
              </div>
              <Button
                onClick={handleReviewSubmit}
                className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl"
                data-testid="submit-review-button"
              >
                Submit Review
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <CardTitle className="font-outfit text-2xl">Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-[#475569] font-manrope">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review, index) => (
                <div key={review.review_id} className="border-b border-[#D1E8FA] pb-4 last:border-0" data-testid={`review-${index}`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-[#1E293B] font-outfit">{review.user_name}</p>
                    <div className="flex items-center space-x-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#475569] font-manrope">{review.comment}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CourseDetail;
