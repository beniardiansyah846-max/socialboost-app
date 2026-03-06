import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { Gift, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function DailyRewardModal({ onClose, onClaim }) {
  const [reward, setReward] = useState(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    checkReward();
  }, []);

  const checkReward = async () => {
    try {
      const response = await axios.get(`${API}/daily-reward`, { withCredentials: true });
      setReward(response.data);
    } catch (error) {
      console.error('Failed to check daily reward:', error);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const response = await axios.post(`${API}/daily-reward/claim`, {}, { withCredentials: true });
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      
      toast.success(`Day ${response.data.day}! You earned ${response.data.coins} coins!`);
      onClaim(response.data.coins);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim reward');
    } finally {
      setClaiming(false);
    }
  };

  if (!reward) return null;

  const dailyRewards = [
    { day: 1, coins: 5 },
    { day: 2, coins: 10 },
    { day: 3, coins: 15 },
    { day: 4, coins: 20 },
    { day: 5, coins: 25 },
    { day: 6, coins: 30 },
    { day: 7, coins: 50 }
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-card rounded-3xl p-8 max-w-md w-full relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            data-testid="close-daily-reward-btn"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-6">
              <Gift className="w-10 h-10" />
            </div>

            <h2 className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
              Daily Reward
            </h2>
            <p className="text-zinc-400 mb-6">
              {reward.can_claim
                ? 'Claim your daily reward now!'
                : `Next reward in ${Math.round(reward.next_claim_hours)} hours`}
            </p>

            <div className="grid grid-cols-7 gap-2 mb-6">
              {dailyRewards.map((day) => {
                const isCurrent = reward.current_streak + 1 === day.day && reward.can_claim;
                const isPast = day.day <= reward.current_streak;
                return (
                  <div
                    key={day.day}
                    className={`p-3 rounded-xl text-center ${
                      isCurrent
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 scale-110'
                        : isPast
                        ? 'bg-green-500/20 border border-green-500/30'
                        : 'bg-zinc-800/50 border border-zinc-700'
                    } transition-all`}
                  >
                    <div className="text-xs font-bold">D{day.day}</div>
                    <div className="text-xs font-bold" style={{fontFamily: 'JetBrains Mono'}}>
                      {day.coins}
                    </div>
                  </div>
                );
              })}
            </div>

            {reward.can_claim && (
              <Button
                onClick={handleClaim}
                className="btn-primary w-full h-12 text-lg"
                disabled={claiming}
                data-testid="claim-daily-reward-btn"
              >
                {claiming ? 'Claiming...' : 'Claim Reward'}
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default DailyRewardModal;