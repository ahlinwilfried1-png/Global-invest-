import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Megaphone, Bell, Sparkles, AlertTriangle, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { GlobalNotification } from '../types';

interface NotificationBannerProps {
  notifications: GlobalNotification[];
}

export default function NotificationBanner({ notifications }: NotificationBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !notifications || notifications.length === 0) return null;

  const current = notifications[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % notifications.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + notifications.length) % notifications.length);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'promo':
        return <Sparkles className="h-5 w-5 text-yellow-400 fill-yellow-400" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-red-400 fill-red-400/20" />;
      default:
        return <Bell className="h-5 w-5 text-blue-400" />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        className="w-full relative bg-blue-950/40 backdrop-blur-md border border-blue-500/20 px-4 py-3 text-white flex items-center justify-between shadow-[0_4px_12px_rgba(59,130,246,0.1)] overflow-hidden"
        id="notification-carousel"
      >
        <div className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-blue-500/10 to-transparent w-16 pointer-events-none"></div>

        <div className="flex items-center space-x-3 flex-1 mr-4">
          <div className="flex-shrink-0 bg-blue-900/40 p-1.5 rounded-lg border border-blue-500/30 animate-pulse">
            {getIcon(current.type)}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-mono text-blue-400 uppercase tracking-wider font-bold">
              {current.title}
            </h4>
            <p className="text-xs text-slate-200 mt-0.5 line-clamp-1">
              {current.message}
            </p>
          </div>
        </div>

        {/* Carousel actions */}
        <div className="flex items-center space-x-2 flex-shrink-0" id="notif-actions">
          {notifications.length > 1 && (
            <div className="flex space-x-0.5 border border-white/10 rounded-lg p-0.5 bg-slate-900/50">
              <button 
                id="btn-prev-notif"
                onClick={handlePrev} 
                className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <button 
                id="btn-next-notif"
                onClick={handleNext} 
                className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          )}

          <button 
            id="btn-dismiss-notif"
            onClick={() => setDismissed(true)} 
            className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
            title="Sauter l'annonce"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
