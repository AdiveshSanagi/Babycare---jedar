import React from 'react';
import { Clock, Star, DollarSign } from 'lucide-react';

const CourseContent = ({ course }) => {
  return (
    <>
      <div className="flex items-center space-x-6 text-sm text-[#475569]">
        <div className="flex items-center space-x-2">
          <Clock className="h-5 w-5" />
          <span className="font-manrope">{course.duration}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
          <span className="font-manrope">
            {course.rating} ({course.reviews_count} reviews)
          </span>
        </div>
        {!course.is_free && (
          <div className="flex items-center space-x-2 text-medical-blue font-semibold">
            <DollarSign className="h-5 w-5" />
            <span className="font-manrope">{course.price}</span>
          </div>
        )}
      </div>

      <div className="prose max-w-none">
        <h3 className="font-outfit text-xl font-semibold text-[#1E293B] mb-2">Course Content</h3>
        <p className="text-base text-[#475569] font-manrope leading-relaxed">{course.content}</p>
      </div>
    </>
  );
};

export default CourseContent;
