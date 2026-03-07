import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import { requestNotificationPermission, subscribeToPushNotifications } from '@/utils/pwa';

function NotificationPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const { t, language } = useLanguage();

  useEffect(() => {
    // Check if already granted or denied
    if (!('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'granted' || Notification.permission === 'denied') {
      return;
    }

    // Check if user dismissed before
    const dismissed = localStorage.getItem('notification-prompt-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      
      // Show again after 3 days
      if (daysSinceDismissed < 3) {
        return;
      }
    }

    // Show prompt after 30 seconds
    const timer = setTimeout(() => {
      setShowPrompt(true);
    }, 30000);

    return () => clearTimeout(timer);
  }, []);

  const handleEnable = async () => {
    const granted = await requestNotificationPermission();
    
    if (granted) {
      // Subscribe to push notifications
      const subscription = await subscribeToPushNotifications();
      if (subscription) {
        // TODO: Send subscription to backend
        console.log('Subscribed to push notifications:', subscription);
      }
      
      setShowPrompt(false);
      localStorage.setItem('notification-enabled', 'true');
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('notification-prompt-dismissed', Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed top-20 md:top-24 right-4 md:right-6 max-w-sm z-50"
      >
        <div className="glass-card rounded-2xl p-6 border border-yellow-500/30 shadow-2xl">
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-zinc-400 hover:text-white"
            data-testid="dismiss-notification-prompt"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center flex-shrink-0">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1" style={{fontFamily: 'Outfit'}}>
                {language === 'id' ? 'Aktifkan Notifikasi' : 'Enable Notifications'}
              </h3>
              <p className="text-sm text-zinc-400">
                {language === 'id'
                  ? 'Dapatkan notifikasi untuk tugas baru dan reward harian!'
                  : 'Get notified about new tasks and daily rewards!'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              onClick={handleEnable}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
              data-testid="enable-notifications-btn"
            >
              <Bell className="w-4 h-4 mr-2" />
              {language === 'id' ? 'Aktifkan' : 'Enable'}
            </Button>

            <button
              onClick={handleDismiss}
              className="w-full text-center text-sm text-zinc-500 hover:text-zinc-400 py-2"
            >
              {language === 'id' ? 'Nanti saja' : 'Not now'}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default NotificationPrompt;
