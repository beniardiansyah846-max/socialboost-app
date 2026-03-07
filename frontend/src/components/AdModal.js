import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

function AdModal({ isOpen, onClose, delayMs = 2000 }) {
  const [showAd, setShowAd] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setShowAd(true);
      }, delayMs);

      return () => clearTimeout(timer);
    } else {
      setShowAd(false);
      setCountdown(5);
    }
  }, [isOpen, delayMs]);

  useEffect(() => {
    if (showAd && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showAd, countdown]);

  const handleClose = () => {
    setShowAd(false);
    onClose();
  };

  if (!showAd) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
        onClick={countdown === 0 ? handleClose : undefined}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative bg-zinc-900 rounded-2xl border border-white/10 max-w-2xl w-full overflow-hidden"
          data-testid="ad-modal"
        >
          {/* Close button - only active after countdown */}
          <button
            onClick={handleClose}
            disabled={countdown > 0}
            className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              countdown > 0
                ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                : 'bg-zinc-800 text-white hover:bg-zinc-700'
            }`}
            data-testid="close-ad-modal-btn"
          >
            {countdown > 0 ? (
              <span className="text-sm font-bold">{countdown}</span>
            ) : (
              <X className="w-5 h-5" />
            )}
          </button>

          {/* Ad content area */}
          <div className="p-8">
            <div className="text-center mb-4">
              <span className="text-xs uppercase tracking-widest text-zinc-600 font-bold">
                Advertisement
              </span>
            </div>

            {/* Ad space - can be replaced with actual ad code */}
            <div className="bg-zinc-950/50 border-2 border-dashed border-zinc-700 rounded-xl p-12 text-center min-h-[400px] flex flex-col items-center justify-center">
              <div className="text-zinc-600 mb-4">
                <svg className="w-20 h-20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <div className="text-xl font-semibold mb-2">Ad Space Available</div>
                <div className="text-sm">Size: 728x400px (Leaderboard)</div>
              </div>
              
              <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/20 rounded-lg max-w-md">
                <p className="text-xs text-zinc-500 leading-relaxed">
                  <strong className="text-purple-300">For Monetization:</strong><br/>
                  Replace this div with your ad network code from:<br/>
                  • Adsterra (Popunder/Banner)<br/>
                  • EvaDav (Native/Push)<br/>
                  • Google AdSense (Display)
                </p>
              </div>
            </div>

            {countdown > 0 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-zinc-500">
                  You can close this in <span className="font-bold text-purple-400">{countdown}</span> seconds...
                </p>
              </div>
            )}

            {countdown === 0 && (
              <div className="mt-4 text-center">
                <Button
                  onClick={handleClose}
                  className="btn-primary"
                  data-testid="continue-btn"
                >
                  Continue
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default AdModal;
