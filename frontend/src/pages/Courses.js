import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Clock, Star, DollarSign } from 'lucide-react';
import axios from 'axios';
import { API } from '../App';
import BookmarkButton from '../components/BookmarkButton';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API}/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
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
      <div className="space-y-8" data-testid="courses-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Pregnancy Courses</h1>
          <p className="text-base text-[#475569] font-manrope">Expert-led training for your pregnancy journey</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => (
            <Card
              key={course.course_id}
              className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
              onClick={() => navigate(`/courses/${course.course_id}`)}
              data-testid={`course-card-${index}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={course.is_free ? 'bg-medical-green' : 'bg-medical-blue'}>
                    {course.is_free ? 'Free' : 'Premium'}
                  </Badge>
                  <div className="flex items-center gap-2">
                    {!course.is_free && (
                      <div className="flex items-center text-medical-blue font-semibold">
                        <DollarSign className="h-4 w-4" />
                        {course.price}
                      </div>
                    )}
                    <div onClick={(e) => e.stopPropagation()}>
                      <BookmarkButton contentType="course" contentId={course.course_id} title={course.title} testId={`bookmark-course-${index}`} />
                    </div>
                  </div>
                </div>
                <CardTitle className="font-outfit text-xl">{course.title}</CardTitle>
                <CardDescription className="font-manrope">{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-[#475569]">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span className="font-manrope">{course.duration}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span className="font-manrope">{course.rating}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl"
                  data-testid={`view-course-button-${index}`}
                >
                  View Course
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Courses;
