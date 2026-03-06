import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { Users, Copy, Gift, Coins } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Referrals() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchUser();
    fetchStats();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/referrals/stats`, { withCredentials: true });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const getReferralLink = () => {
    if (!stats) return '';
    return `${window.location.origin}/register?ref=${stats.referral_code}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getReferralLink());
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
    toast.success('Referral link copied!');
  };

  if (!user || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] pb-12" data-testid="referrals-page">
      <Navbar user={user} />
      
      <div className="max-w-5xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
            Invite <span className="text-gradient">Friends</span>
          </h1>
          <p className="text-zinc-400">Earn 20 coins for every friend who joins!</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-2xl p-6 text-center"
            data-testid="total-referrals-card"
          >
            <Users className="w-10 h-10 text-purple-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
              {stats.total_referrals}
            </div>
            <div className="text-sm text-zinc-400">Total Referrals</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl p-6 text-center"
            data-testid="coins-earned-card"
          >
            <Coins className="w-10 h-10 text-yellow-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2 text-gradient" style={{fontFamily: 'Outfit'}}>
              {stats.total_coins_earned}
            </div>
            <div className="text-sm text-zinc-400">Coins Earned</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-6 text-center"
          >
            <Gift className="w-10 h-10 text-pink-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
              +20
            </div>
            <div className="text-sm text-zinc-400">Per Referral</div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-8 mb-12"
        >
          <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>Your Referral Link</h2>
          
          <div className="flex gap-3">
            <Input
              value={getReferralLink()}
              readOnly
              className="bg-zinc-950/50 border-zinc-800 text-zinc-400"
              data-testid="referral-link-input"
            />
            <Button
              onClick={handleCopyLink}
              className="btn-primary"
              data-testid="copy-referral-link-btn"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
          </div>

          <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl">
            <div className="text-sm text-zinc-300">
              <div className="font-semibold mb-2">🎁 Referral Rewards:</div>
              <ul className="space-y-1 text-zinc-400">
                <li>• You earn <span className="text-purple-300 font-semibold">20 coins</span> when someone signs up with your link</li>
                <li>• You earn <span className="text-purple-300 font-semibold">5 coins</span> every time they complete a task</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {stats.referred_users.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-8"
          >
            <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>Referred Users</h2>
            
            <div className="space-y-4">
              {stats.referred_users.map((ref, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-zinc-900/40 rounded-xl border border-white/5"
                  data-testid={`referred-user-${idx}`}
                >
                  <div className="flex items-center gap-4">
                    {ref.picture ? (
                      <img src={ref.picture} alt={ref.name} className="w-12 h-12 rounded-full" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold">
                        {ref.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="font-semibold">{ref.name}</div>
                      <div className="text-sm text-zinc-500">{ref.tasks_completed} tasks completed</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-3 py-1">
                    <Coins className="w-4 h-4 text-yellow-400" />
                    <span className="font-bold text-yellow-300">+{ref.coins_earned}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Referrals;