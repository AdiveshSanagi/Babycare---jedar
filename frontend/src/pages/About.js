import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Target, Users, Award, Heart, Star } from 'lucide-react';

const About = () => {
  const team = [
    { name: 'Dr. Sarah Johnson', role: 'Chief Medical Officer', specialty: 'OB-GYN, 20+ years' },
    { name: 'Dr. Emily Chen', role: 'Head of Nutrition', specialty: 'Registered Dietitian' },
    { name: 'Maria Rodriguez', role: 'Community Director', specialty: 'Certified Doula' },
    { name: 'Dr. Priya Patel', role: 'Pediatric Advisor', specialty: 'Pediatrician, 15+ years' }
  ];

  const testimonials = [
    { name: 'Jessica M.', quote: 'Empowered Pregnancy guided me through every step of my journey. The AI assistant answered questions I was too embarrassed to ask my doctor!' },
    { name: 'Amanda L.', quote: 'The courses and community support helped me feel prepared for motherhood. Forever grateful for this platform.' },
    { name: 'Rachel K.', quote: 'The weekly development updates were my favorite! I felt connected to my baby throughout pregnancy.' }
  ];

  const stats = [
    { number: '50,000+', label: 'Happy Mothers' },
    { number: '10', label: 'Expert Courses' },
    { number: '98%', label: 'Satisfaction Rate' },
    { number: '24/7', label: 'AI Support' }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="about-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">About Us</h1>
          <p className="text-base text-[#475569] font-manrope">Empowering mothers, one journey at a time</p>
        </div>

        {/* Mission */}
        <Card className="border-[#D1E8FA] shadow-sm bg-gradient-to-br from-medical-blue/5 to-medical-green/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Target className="h-8 w-8 text-medical-blue" />
              <CardTitle className="font-outfit text-2xl">Our Mission</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-base text-[#1E293B] font-manrope leading-relaxed">
              At Empowered Pregnancy, we believe every mother deserves expert guidance, emotional support, and comprehensive resources throughout her pregnancy and parenting journey. Our mission is to provide accessible, evidence-based healthcare information combined with compassionate community support to empower mothers worldwide.
            </p>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <Card key={i} className="border-[#D1E8FA] shadow-sm text-center" data-testid={`stat-${i}`}>
              <CardContent className="p-6">
                <p className="text-3xl sm:text-4xl font-bold text-medical-blue font-outfit mb-2">{stat.number}</p>
                <p className="text-sm text-[#475569] font-manrope">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Team */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Users className="h-8 w-8 text-medical-blue" />
            <h2 className="text-2xl sm:text-3xl font-outfit font-semibold text-[#1E293B]">Meet Our Team</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {team.map((member, i) => (
              <Card key={i} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`team-${i}`}>
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-medical-blue to-medical-green rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold font-outfit">
                      {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#1E293B] font-outfit">{member.name}</h3>
                  <p className="text-sm text-medical-blue font-semibold font-manrope mt-1">{member.role}</p>
                  <p className="text-xs text-[#475569] font-manrope mt-2">{member.specialty}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Success Stories */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Award className="h-8 w-8 text-medical-green" />
            <h2 className="text-2xl sm:text-3xl font-outfit font-semibold text-[#1E293B]">Success Stories</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <Card key={i} className="border-[#D1E8FA] shadow-sm" data-testid={`testimonial-${i}`}>
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>
                  <p className="text-sm text-[#475569] font-manrope italic mb-4">"{t.quote}"</p>
                  <p className="font-semibold text-[#1E293B] font-outfit">— {t.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Values */}
        <Card className="border-[#D1E8FA] shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Heart className="h-8 w-8 text-red-500" />
              <CardTitle className="font-outfit text-2xl">Our Values</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-4">
            <div className="bg-medical-lightbg rounded-xl p-4">
              <h4 className="font-semibold text-medical-blue font-outfit mb-2">Trust</h4>
              <p className="text-sm text-[#475569] font-manrope">Evidence-based information from certified healthcare professionals</p>
            </div>
            <div className="bg-medical-lightbg rounded-xl p-4">
              <h4 className="font-semibold text-medical-blue font-outfit mb-2">Empathy</h4>
              <p className="text-sm text-[#475569] font-manrope">Compassionate support at every stage of your journey</p>
            </div>
            <div className="bg-medical-lightbg rounded-xl p-4">
              <h4 className="font-semibold text-medical-blue font-outfit mb-2">Community</h4>
              <p className="text-sm text-[#475569] font-manrope">A supportive network of mothers empowering each other</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default About;
