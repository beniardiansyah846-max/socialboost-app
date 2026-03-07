import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  isAppInstalled,
  triggerInstallPrompt,
  isIOS,
  isAndroid,
  getInstallInstructions
} from '@/utils/pwa';

function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstallable, setIsInstallable] = useState(false);
  const { t, language } = useLanguage();

  useEffect(() => {
    // Check if already installed
    if (isAppInstalled()) {
      return;
    }

    // Check if prompt was dismissed
    const dismissed = localStorage.getItem('pwa-prompt-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      
      // Show again after 7 days
      if (daysSinceDismissed < 7) {
        return;
      }
    }

    // Listen for installable event
    const handleInstallable = () => {
      setIsInstallable(true);
      // Show prompt after 10 seconds
      setTimeout(() => {
        setShowPrompt(true);
      }, 10000);
    };

    window.addEventListener('pwa-installable', handleInstallable);

    // For iOS, show after delay (no beforeinstallprompt event)
    if (isIOS() && !isAppInstalled()) {
      setTimeout(() => {
        setShowPrompt(true);
      }, 15000);
    }

    return () => {
      window.removeEventListener('pwa-installable', handleInstallable);
    };
  }, []);

  const handleInstall = async () => {
    if (isInstallable) {
      const installed = await triggerInstallPrompt();
      if (installed) {
        setShowPrompt(false);
        localStorage.setItem('pwa-installed', 'true');
      }
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-dismissed', Date.now().toString());
  };

  const instructions = getInstallInstructions();

  if (!showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50"
      >
        <div className="glass-card rounded-2xl p-6 border-2 border-purple-500/30 shadow-2xl">
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-zinc-400 hover:text-white"
            data-testid="dismiss-install-prompt"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1" style={{fontFamily: 'Outfit'}}>
                {language === 'id' ? 'Install SocialBoost' : 'Install SocialBoost'}
              </h3>
              <p className="text-sm text-zinc-400">
                {language === 'id'
                  ? 'Akses lebih cepat dan dapatkan notifikasi tugas baru!'
                  : 'Faster access and get notifications for new tasks!'}
              </p>
            </div>
          </div>

          {isIOS() || isAndroid() ? (
            <div className="mb-4 p-3 bg-zinc-900/50 rounded-lg">
              <p className="text-xs font-semibold mb-2 text-purple-300">
                {language === 'id' ? 'Cara Install:' : 'How to Install:'}
              </p>
              <ol className="text-xs text-zinc-400 space-y-1 list-decimal list-inside">
                {instructions.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          ) : (
            <Button
              onClick={handleInstall}
              className="w-full btn-primary mb-2"
              data-testid="install-pwa-btn"
            >
              <Download className="w-4 h-4 mr-2" />
              {language === 'id' ? 'Install Sekarang' : 'Install Now'}
            </Button>
          )}

          <button
            onClick={handleDismiss}
            className="w-full text-center text-sm text-zinc-500 hover:text-zinc-400"
          >
            {language === 'id' ? 'Nanti saja' : 'Maybe later'}
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default InstallPrompt;
