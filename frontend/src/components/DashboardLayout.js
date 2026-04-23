import React, { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';
import { Baby, Home, BookOpen, Users, Heart, UserCircle, Activity, FileText, Info, LogOut, Menu, X, Bookmark } from 'lucide-react';
import { Button } from './ui/button';
import AIChatbot from './AIChatbot';
import NotificationBell from './NotificationBell';

const DashboardLayout = ({ children, navigation, showNotifications = true, showChatbot = true }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const defaultNavigation = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Pregnancy Journey', path: '/pregnancy-journey', icon: Activity },
    { name: 'Health & Wellness', path: '/health-wellness', icon: Heart },
    { name: 'Parenting Prep', path: '/parenting-prep', icon: Baby },
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'Community', path: '/community', icon: Users },
    { name: 'Bookmarks', path: '/bookmarks', icon: Bookmark },
    { name: 'Resources', path: '/resources', icon: FileText },
    { name: 'About', path: '/about', icon: Info },
  ];
  const sidebarNavigation = navigation || defaultNavigation;

  return (
    <div className="min-h-screen bg-medical-lightbg">
      {/* Top Navigation */}
      <header className="bg-white border-b border-[#D1E8FA] sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden text-medical-blue"
                data-testid="mobile-sidebar-toggle"
              >
                {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
              <Baby className="h-8 w-8 text-medical-blue" />
              <span className="text-2xl font-outfit font-bold text-[#1E293B]">Empowered Pregnancy</span>
            </div>
            <div className="flex items-center space-x-4">
              {showNotifications ? <NotificationBell /> : null}
              <div className="hidden sm:flex items-center space-x-2">
                <UserCircle className="h-5 w-5 text-medical-blue" />
                <span className="text-sm font-medium text-[#1E293B] font-manrope">{user?.name}</span>
              </div>
              <Button
                onClick={logout}
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                data-testid="logout-button"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-[#D1E8FA] transform transition-transform duration-300 ease-in-out lg:transform-none ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className="p-4 space-y-2 mt-16 lg:mt-0">
            {sidebarNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 font-manrope ${
                    isActive
                      ? 'bg-medical-blue text-white shadow-md'
                      : 'text-[#475569] hover:bg-medical-blue/10 hover:text-medical-blue'
                  }`}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* AI Chatbot */}
      {showChatbot ? <AIChatbot /> : null}
    </div>
  );
};

export default DashboardLayout;