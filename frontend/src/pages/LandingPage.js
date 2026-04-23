import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Baby, Heart, Users, BookOpen, MessageCircle, Shield, ArrowRight, CheckCircle, Star, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { API } from '../App';
import EmbryoVisualization from '../components/EmbryoVisualization';

const LandingPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    navigate('/register');
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/newsletter/subscribe`, { email });
      toast.success('Successfully subscribed to newsletter!');
      setEmail('');
    } catch (error) {
      toast.error('Failed to subscribe. Please try again.');
    }
  };

  const features = [
    { icon: Heart, title: 'Expert Pregnancy Guidance', description: 'Professional advice at every stage' },
    { icon: Baby, title: 'Monthly Baby Tracking', description: 'Monitor your baby\'s development' },
    { icon: MessageCircle, title: 'AI Healthcare Assistant', description: '24/7 pregnancy support chatbot' },
    { icon: Shield, title: 'Safe Diet Recommendations', description: 'Trimester-specific nutrition plans' },
    { icon: Users, title: 'Parenting Preparation', description: 'Ready yourself for motherhood' },
    { icon: BookOpen, title: 'Online Courses', description: 'Expert-led training programs' },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Mother of 2',
      content: 'This platform guided me through my entire pregnancy journey. The week-by-week updates were incredibly helpful!',
      rating: 5
    },
    {
      name: 'Emily Chen',
      role: 'First-time Mom',
      content: 'The AI chatbot answered all my questions instantly. I felt supported throughout my pregnancy.',
      rating: 5
    },
    {
      name: 'Maria Garcia',
      role: 'Expecting Mother',
      content: 'The courses are amazing! I learned everything about labor, delivery, and newborn care.',
      rating: 5
    },
  ];

  return (
    <div className="min-h-screen bg-medical-lightbg">
      {/* Navigation */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-50 backdrop-blur-xl bg-medical-lightbg/80 border-b border-[#D1E8FA]"
      >
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Baby className="h-8 w-8 text-medical-blue" />
              <span className="text-2xl font-outfit font-bold text-[#1E293B]">Empowered Pregnancy</span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Button
                variant="ghost"
                onClick={() => navigate('/login')}
                className="text-[#475569] hover:text-medical-blue font-manrope"
                data-testid="nav-login-button"
              >
                Login
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/admin/login')}
                className="text-[#475569] hover:text-medical-blue font-manrope"
              >
                Admin
              </Button>
              <Button
                onClick={() => navigate('/register')}
                className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-2xl px-6 font-semibold transition-all duration-300"
                data-testid="nav-register-button"
              >
                Register
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-medical-blue"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden mt-4 pb-4 space-y-3"
            >
              <Button
                variant="ghost"
                onClick={() => navigate('/login')}
                className="w-full text-[#475569] hover:text-medical-blue"
              >
                Login
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/admin/login')}
                className="w-full text-[#475569] hover:text-medical-blue"
              >
                Admin
              </Button>
              <Button
                onClick={() => navigate('/register')}
                className="w-full bg-medical-blue hover:bg-[#256BB3] text-white rounded-2xl"
              >
                Register
              </Button>
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 px-4 sm:px-6">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.pexels.com/photos/1103970/pexels-photo-1103970.jpeg"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="container mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-xs tracking-[0.2em] uppercase font-bold text-medical-blue mb-4" data-testid="hero-overline">
                YOUR JOURNEY STARTS HERE
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight font-bold text-[#1E293B] mb-6 font-outfit" data-testid="hero-headline">
                Your Complete Pregnancy Journey Companion
              </h1>
              <p className="text-base leading-relaxed text-[#475569] mb-8 font-manrope" data-testid="hero-subheadline">
                Expert guidance, personalized tracking, and compassionate support from pregnancy through parenting. Join thousands of empowered mothers on their journey.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleGetStarted}
                  size="lg"
                  className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-2xl px-8 py-6 text-lg font-semibold transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                  data-testid="hero-get-started-button"
                >
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  onClick={() => navigate('/login')}
                  size="lg"
                  variant="outline"
                  className="border-2 border-medical-blue text-medical-blue hover:bg-medical-blue/10 rounded-2xl px-8 py-6 text-lg font-semibold transition-all duration-300"
                  data-testid="hero-login-button"
                >
                  Sign In
                </Button>
                <Button
                  onClick={() => navigate('/admin/login')}
                  size="lg"
                  variant="outline"
                  className="border-2 border-medical-blue text-medical-blue hover:bg-medical-blue/10 rounded-2xl px-8 py-6 text-lg font-semibold transition-all duration-300"
                >
                  Admin Login
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative flex justify-center"
            >
              <img
                src="https://images.unsplash.com/photo-1762538676770-b4215eff3d74"
                alt="Pregnant woman"
                className="rounded-2xl shadow-2xl max-w-sm w-full"
                data-testid="hero-image"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Embryo Development Visualization */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="text-xs tracking-[0.2em] uppercase font-bold text-medical-blue mb-4">DEVELOPMENT JOURNEY</div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-semibold text-[#1E293B] mb-4 font-outfit" data-testid="embryo-section-title">
              Your Baby's 9-Month Journey
            </h2>
            <p className="text-base leading-relaxed text-[#475569] max-w-2xl mx-auto font-manrope">
              Discover the beautiful transformation from conception to birth
            </p>
          </motion.div>

          <EmbryoVisualization />
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 px-4 sm:px-6 bg-medical-lightbg">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="text-xs tracking-[0.2em] uppercase font-bold text-medical-blue mb-4">WHY CHOOSE US</div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-semibold text-[#1E293B] mb-4 font-outfit">
              Everything You Need for a Healthy Pregnancy
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="bg-white border border-[#D1E8FA] shadow-sm rounded-2xl p-6 transition-all duration-300 hover:shadow-md"
                  data-testid={`feature-card-${index}`}
                >
                  <div className="w-14 h-14 bg-medical-blue/10 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="h-7 w-7 text-medical-blue" />
                  </div>
                  <h3 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1E293B] mb-2 font-outfit">
                    {feature.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[#475569] font-manrope">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="text-xs tracking-[0.2em] uppercase font-bold text-medical-blue mb-4">TESTIMONIALS</div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-semibold text-[#1E293B] mb-4 font-outfit">
              Trusted by Thousands of Mothers
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-medical-lightbg border border-[#D1E8FA] shadow-sm rounded-2xl p-6"
                data-testid={`testimonial-card-${index}`}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-medical-green text-medical-green" />
                  ))}
                </div>
                <p className="text-base leading-relaxed text-[#475569] mb-4 font-manrope italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <p className="font-semibold text-[#1E293B] font-outfit">{testimonial.name}</p>
                  <p className="text-sm text-[#475569] font-manrope">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 px-4 sm:px-6 bg-medical-blue text-white">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-semibold mb-4 font-outfit">
              Stay Updated with Pregnancy Tips
            </h2>
            <p className="text-base leading-relaxed mb-8 font-manrope max-w-2xl mx-auto opacity-90">
              Get weekly expert advice, nutrition tips, and milestone updates delivered to your inbox
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-white text-gray-900 border-none rounded-xl px-6 py-6 focus:ring-2 focus:ring-white"
                data-testid="newsletter-email-input"
              />
              <Button
                type="submit"
                className="bg-medical-green hover:bg-[#48B877] text-white rounded-xl px-8 py-6 font-semibold transition-all duration-300"
                data-testid="newsletter-submit-button"
              >
                Subscribe
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1E293B] text-white py-12 px-4 sm:px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Baby className="h-6 w-6 text-medical-green" />
                <span className="text-xl font-outfit font-bold">Empowered Pregnancy</span>
              </div>
              <p className="text-sm text-gray-400 font-manrope">
                Your trusted companion for a healthy pregnancy journey
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 font-outfit">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400 font-manrope">
                <li><a href="#" className="hover:text-medical-green transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Courses</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Resources</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 font-outfit">Support</h3>
              <ul className="space-y-2 text-sm text-gray-400 font-manrope">
                <li><a href="#" className="hover:text-medical-green transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-medical-green transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 font-outfit">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-400 font-manrope">
                <li>Email: support@empoweredpregnancy.com</li>
                <li>Phone: 1-800-PREGNANCY</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-sm text-gray-400 font-manrope">
            <p>&copy; 2026 Empowered Pregnancy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;