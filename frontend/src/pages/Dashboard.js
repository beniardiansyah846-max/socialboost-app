import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Coins, TrendingUp, CheckCircle, Users, Calendar, Award } from 'lucide-react';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import DailyRewardModal from '@/components/DailyRewardModal';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [tasks, setTasks] = useState([]);
  const { t } = useLanguage();

  useEffect(() => {
    fetchUserData();
    fetchTasks();
    checkDailyReward();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`, { withCredentials: true });
      setTasks(response.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const checkDailyReward = async () => {
    try {
      const response = await axios.get(`${API}/daily-reward`, { withCredentials: true });
      if (response.data.can_claim) {
        setShowDailyReward(true);
      }
    } catch (error) {
      console.error('Failed to check daily reward:', error);
    }
  };

  const handleRewardClaimed = (coins) => {
    if (user) {
      setUser({ ...user, coins: user.coins + coins });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] pb-20 md:pb-12" data-testid="dashboard-page">
      <Navbar user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
            Welcome back, <span className="text-gradient">{user.name}</span>
          </h1>
          <p className="text-zinc-400">Ready to earn some coins today?</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-2xl p-6 col-span-1 lg:col-span-2 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20"
            data-testid="coin-balance-card"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-zinc-400">Total Coins</h3>
              <Coins className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="text-5xl font-bold text-gradient mb-2" style={{fontFamily: 'Outfit'}}>
              {user.coins}
            </div>
            <p className="text-sm text-zinc-500">Keep earning to promote your accounts!</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-zinc-400">Tasks Completed</h3>
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div className="text-4xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
              {user.tasks_completed}
            </div>
            <p className="text-sm text-zinc-500">Total tasks finished</p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Link to="/earn" className="block">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.02 }}
              className="glass-card rounded-2xl p-6 hover:border-purple-500/30 transition-all cursor-pointer"
              data-testid="earn-coins-quick-action"
            >
              <Coins className="w-10 h-10 text-purple-400 mb-4" />
              <h3 className="text-xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>Earn Coins</h3>
              <p className="text-sm text-zinc-400">Complete tasks and earn rewards</p>
            </motion.div>
          </Link>

          <Link to="/promote" className="block">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              className="glass-card rounded-2xl p-6 hover:border-pink-500/30 transition-all cursor-pointer"
              data-testid="promote-quick-action"
            >
              <TrendingUp className="w-10 h-10 text-pink-400 mb-4" />
              <h3 className="text-xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>Promote</h3>
              <p className="text-sm text-zinc-400">Boost your social media</p>
            </motion.div>
          </Link>

          <Link to="/referrals" className="block">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.02 }}
              className="glass-card rounded-2xl p-6 hover:border-cyan-500/30 transition-all cursor-pointer"
              data-testid="referrals-quick-action"
            >
              <Users className="w-10 h-10 text-cyan-400 mb-4" />
              <h3 className="text-xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>Referrals</h3>
              <p className="text-sm text-zinc-400">Invite friends and earn</p>
            </motion.div>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-2xl p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold" style={{fontFamily: 'Outfit'}}>Available Tasks</h2>
            <Link to="/earn">
              <Button variant="outline" className="bg-white/5 border-white/10 hover:bg-white/10" data-testid="view-all-tasks-btn">
                View All
              </Button>
            </Link>
          </div>

          {tasks.length === 0 ? (
            <p className="text-center text-zinc-500 py-12">No tasks available at the moment. Check back later!</p>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.task_id}
                  className="flex items-center justify-between p-4 bg-zinc-900/40 rounded-xl border border-white/5 hover:border-purple-500/30 transition-all"
                  data-testid={`task-preview-${task.task_id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                      {task.platform === 'youtube' && '🎥'}
                      {task.platform === 'tiktok' && '🎵'}
                      {task.platform === 'facebook' && '👍'}
                    </div>
                    <div>
                      <div className="font-semibold capitalize">{task.action_type} on {task.platform}</div>
                      <div className="text-sm text-zinc-500">{task.total_completions}/{task.max_completions} completed</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-4 py-2">
                    <Coins className="w-4 h-4 text-yellow-400" />
                    <span className="font-bold text-yellow-300">{task.coin_reward}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <div className="mt-8 glass-card rounded-xl p-4 border-dashed border-zinc-700 bg-zinc-900/20 text-center" data-testid="ad-container-dashboard">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">{t('common.advertisement')}</span>
          <div className="text-zinc-600 py-8">{t('common.adSpace')}</div>
        </div>
      </div>

      <BottomNav />

      {showDailyReward && (
        <DailyRewardModal
          onClose={() => setShowDailyReward(false)}
          onClaim={handleRewardClaimed}
        />
      )}
    </div>
  );
}

export default Dashboard;
