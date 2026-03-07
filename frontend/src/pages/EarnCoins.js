import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Coins, ExternalLink, Clock, Youtube, Music, ThumbsUp, RefreshCw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import AdModal from '@/components/AdModal';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useLanguage } from '@/i18n/LanguageContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function EarnCoins() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showAdModal, setShowAdModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    fetchUser();
    fetchTasks();
  }, [filter]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const params = filter !== 'all' ? { platform: filter } : {};
      const response = await axios.get(`${API}/tasks`, {
        params,
        withCredentials: true
      });
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchUser(), fetchTasks()]);
    setTimeout(() => {
      setRefreshing(false);
      toast.success(t('toast.refreshed') || 'Refreshed!');
    }, 500);
  };

  const handleOpenTask = (url) => {
    window.open(url, '_blank');
  };

  const handleCompleteTask = async (taskId, coinReward) => {
    if (cooldown > 0) {
      toast.error(`Please wait ${cooldown} seconds before completing another task`);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/tasks/${taskId}/complete`,
        {},
        { withCredentials: true }
      );
      
      toast.success(`+${coinReward} coins earned!`);
      setUser({ ...user, coins: response.data.total_coins });
      setCooldown(10);
      fetchTasks();
      
      // Show ad modal after 1.5 seconds
      setTimeout(() => {
        setShowAdModal(true);
      }, 1500);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to complete task';
      toast.error(message);
      
      if (message.includes('wait')) {
        const seconds = parseInt(message.match(/\d+/)?.[0] || 10);
        setCooldown(seconds);
      }
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return <Youtube className="w-6 h-6" />;
      case 'tiktok': return <Music className="w-6 h-6" />;
      case 'facebook': return <ThumbsUp className="w-6 h-6" />;
      default: return null;
    }
  };

  const getPlatformColor = (platform) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return 'from-red-500 to-red-600';
      case 'tiktok': return 'from-cyan-500 to-blue-600';
      case 'facebook': return 'from-blue-500 to-blue-700';
      default: return 'from-purple-500 to-pink-500';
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
    <div className="min-h-screen bg-[#050505] pb-20 md:pb-12" data-testid="earn-coins-page">
      <Navbar user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl sm:text-4xl font-bold" style={{fontFamily: 'Outfit'}}>
              {t('earn.title')} <span className="text-gradient">{t('common.coins')}</span>
            </h1>
            
            {/* Pull to Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-all active:scale-95 min-h-[44px] min-w-[44px]"
              data-testid="refresh-tasks-btn"
            >
              <RefreshCw className={`w-5 h-5 text-purple-400 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-sm hidden sm:inline">{t('common.refresh') || 'Refresh'}</span>
            </button>
          </div>
          <p className="text-zinc-400 text-sm sm:text-base">{t('earn.subtitle')}</p>
        </motion.div>

        <Tabs defaultValue="all" onValueChange={setFilter} className="mb-6 sm:mb-8">
          <TabsList className="bg-zinc-900/40 border border-white/5 w-full justify-start overflow-x-auto">
            <TabsTrigger value="all" className="min-h-[44px]" data-testid="filter-all-tab">{t('earn.allPlatforms')}</TabsTrigger>
            <TabsTrigger value="youtube" className="min-h-[44px]" data-testid="filter-youtube-tab">{t('earn.youtube')}</TabsTrigger>
            <TabsTrigger value="tiktok" className="min-h-[44px]" data-testid="filter-tiktok-tab">{t('earn.tiktok')}</TabsTrigger>
            <TabsTrigger value="facebook" className="min-h-[44px]" data-testid="filter-facebook-tab">{t('earn.facebook')}</TabsTrigger>
          </TabsList>
        </Tabs>

        {cooldown > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 glass-card rounded-xl p-4 border-yellow-500/30 bg-yellow-500/5"
            data-testid="cooldown-timer"
          >
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-yellow-400" />
              <div>
                <div className="font-semibold">Task Cooldown Active</div>
                <div className="text-sm text-zinc-400">Please wait {cooldown} seconds before completing another task</div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {tasks.length === 0 ? (
            <div className="col-span-full text-center py-20">
              <Coins className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
              <p className="text-zinc-500">{t('dashboard.noTasks')}</p>
            </div>
          ) : (
            tasks.map((task, idx) => (
              <motion.div
                key={task.task_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="task-card glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:border-purple-500/30"
                data-testid={`task-card-${task.task_id}`}
              >
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br ${getPlatformColor(task.platform)} flex items-center justify-center`}>
                    {getPlatformIcon(task.platform)}
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-2.5 sm:px-3 py-1">
                    <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-400" />
                    <span className="font-bold text-yellow-300 text-sm sm:text-base">{task.coin_reward}</span>
                  </div>
                </div>

                <h3 className="font-bold text-base sm:text-lg mb-1.5 sm:mb-2 capitalize" style={{fontFamily: 'Outfit'}}>
                  {task.action_type} on {task.platform}
                </h3>

                <div className="text-xs sm:text-sm text-zinc-400 mb-3 sm:mb-4">
                  {task.total_completions}/{task.max_completions} {t('dashboard.completed')}
                </div>

                <div className="w-full bg-zinc-800 rounded-full h-1.5 sm:h-2 mb-3 sm:mb-4">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 sm:h-2 rounded-full transition-all"
                    style={{ width: `${(task.total_completions / task.max_completions) * 100}%` }}
                  />
                </div>

                {task.is_completed ? (
                  <Button
                    disabled
                    className="w-full bg-green-500/20 text-green-300 border border-green-500/30 min-h-[44px]"
                    data-testid={`task-completed-${task.task_id}`}
                  >
                    ✓ {t('common.completed') || 'Completed'}
                  </Button>
                ) : !task.can_complete ? (
                  <Button
                    disabled
                    className="w-full bg-zinc-800 text-zinc-500 min-h-[44px]"
                    data-testid={`task-full-${task.task_id}`}
                  >
                    {t('earn.taskFull')}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Button
                      onClick={() => handleOpenTask(task.target_url)}
                      variant="outline"
                      className="w-full bg-white/5 border-white/10 hover:bg-white/10 min-h-[44px]"
                      data-testid={`open-task-${task.task_id}`}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {t('earn.openTask')}
                    </Button>
                    <Button
                      onClick={() => handleCompleteTask(task.task_id, task.coin_reward)}
                      className="w-full btn-primary min-h-[44px]"
                      disabled={loading || cooldown > 0}
                      data-testid={`complete-task-${task.task_id}`}
                    >
                      {loading ? t('earn.verifying') : t('earn.taskCompleted')}
                    </Button>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>

        <div className="mt-6 sm:mt-8 glass-card rounded-xl p-4 border-dashed border-zinc-700 bg-zinc-900/20 text-center" data-testid="ad-container-earn">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">{t('common.advertisement')}</span>
          <div className="text-zinc-600 py-8">{t('common.adSpace')}</div>
        </div>
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNav />

      {/* Ad Modal - shown after completing task */}
      <AdModal 
        isOpen={showAdModal} 
        onClose={() => setShowAdModal(false)}
        delayMs={0}
      />
    </div>
  );
}

export default EarnCoins;
