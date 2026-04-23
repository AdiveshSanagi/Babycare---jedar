import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check } from 'lucide-react';
import { Button } from './ui/button';
import axios from 'axios';
import { API, getAuthHeader } from '../App';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/notifications/unread-count`, { headers: getAuthHeader() });
      setUnreadCount(res.data.count);
    } catch (e) {
      console.error('Failed to fetch unread count:', e);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/notifications`, { headers: getAuthHeader() });
      setNotifications(res.data);
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await axios.put(`${API}/notifications/read-all`, {}, { headers: getAuthHeader() });
      setUnreadCount(0);
      fetchNotifications();
    } catch (e) {
      console.error('Failed to mark all read:', e);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-medical-blue/10 transition-colors"
        data-testid="notification-bell-button"
      >
        <Bell className="h-6 w-6 text-medical-blue" />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
            data-testid="unread-badge"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-[#D1E8FA] z-50 overflow-hidden"
              data-testid="notifications-panel"
            >
              <div className="bg-medical-blue text-white p-4 flex items-center justify-between">
                <h3 className="font-outfit font-semibold">Notifications</h3>
                {notifications.length > 0 && unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs flex items-center gap-1 hover:text-medical-green"
                    data-testid="mark-all-read-button"
                  >
                    <Check className="h-3 w-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-[#475569] font-manrope">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((n, i) => (
                    <div
                      key={n.notification_id}
                      className={`p-4 border-b border-[#D1E8FA] hover:bg-medical-lightbg transition-colors ${!n.read ? 'bg-medical-blue/5' : ''}`}
                      data-testid={`notification-${i}`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.read && <span className="w-2 h-2 bg-medical-blue rounded-full mt-2 flex-shrink-0"></span>}
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-[#1E293B] font-outfit">{n.title}</p>
                          <p className="text-xs text-[#475569] font-manrope mt-1">{n.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
