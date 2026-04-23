import React from 'react';
import { Card, CardContent } from './ui/card';
import { Baby, BookOpen, Award, Calendar } from 'lucide-react';

const DashboardStats = ({ pregnancyWeek, totalEnrollments, completedCourses, dueDate }) => {
  const stats = [
    {
      icon: Baby,
      iconBg: 'bg-medical-blue/10',
      iconColor: 'text-medical-blue',
      label: 'Pregnancy Week',
      value: `${pregnancyWeek} / 40`,
      testId: 'stat-pregnancy-week'
    },
    {
      icon: BookOpen,
      iconBg: 'bg-medical-green/10',
      iconColor: 'text-medical-green',
      label: 'Enrolled Courses',
      value: totalEnrollments,
      testId: 'stat-enrollments'
    },
    {
      icon: Award,
      iconBg: 'bg-yellow-500/10',
      iconColor: 'text-yellow-500',
      label: 'Completed',
      value: completedCourses,
      testId: 'stat-completed'
    },
    {
      icon: Calendar,
      iconBg: 'bg-purple-500/10',
      iconColor: 'text-purple-500',
      label: 'Due Date',
      value: dueDate ? new Date(dueDate).toLocaleDateString() : 'Not set',
      isSmall: true,
      testId: 'stat-due-date'
    }
  ];

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card
            key={stat.testId}
            className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all duration-300"
            data-testid={stat.testId}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 ${stat.iconBg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                </div>
                <div>
                  <p className="text-sm text-[#475569] font-manrope">{stat.label}</p>
                  <p className={`${stat.isSmall ? 'text-lg' : 'text-2xl'} font-bold text-[#1E293B] font-outfit`}>
                    {stat.value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default DashboardStats;
