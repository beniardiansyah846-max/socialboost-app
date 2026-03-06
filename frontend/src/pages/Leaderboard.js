import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Award, Trophy, Medal, Coins, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Leaderboard() {
  const [user, setUser] = useState(null);
  const [leaders, setLeaders] = useState([]);
  const [sortBy, setSortBy] = useState('coins');

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [sortBy]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/leaderboard`, {
        params: { sort_by: sortBy },
        withCredentials: true
      });
      setLeaders(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy className="w-6 h-6 text-yellow-400" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="text-zinc-500 font-bold">#{index + 1}</span>;
  };

  const getRankColor = (index) => {
    if (index === 0) return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30';
    if (index === 1) return 'from-gray-400/20 to-gray-500/20 border-gray-400/30';
    if (index === 2) return 'from-amber-600/20 to-amber-700/20 border-amber-600/30';
    return 'from-purple-500/5 to-pink-500/5 border-white/5';
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] pb-12" data-testid="leaderboard-page">
      <Navbar user={user} />
      
      <div className="max-w-5xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <Award className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
            <span className="text-gradient">Leaderboard</span>
          </h1>
          <p className="text-zinc-400">See who's leading the community</p>
        </motion.div>

        <Tabs defaultValue="coins" onValueChange={setSortBy} className="mb-8">
          <TabsList className="bg-zinc-900/40 border border-white/5 w-full justify-center">
            <TabsTrigger value="coins" data-testid="sort-by-coins-tab">
              <Coins className="w-4 h-4 mr-2" />
              Top Earners
            </TabsTrigger>
            <TabsTrigger value="tasks_completed" data-testid="sort-by-tasks-tab">
              <CheckCircle className="w-4 h-4 mr-2" />
              Most Active
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {leaders.length === 0 ? (
            <div className="text-center py-20">
              <Award className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
              <p className="text-zinc-500">No data available yet</p>
            </div>
          ) : (
            leaders.map((leader, index) => (
              <motion.div
                key={leader.user_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`glass-card rounded-2xl p-6 bg-gradient-to-r ${getRankColor(index)} ${
                  leader.user_id === user.user_id ? 'ring-2 ring-purple-500' : ''
                }`}
                data-testid={`leaderboard-rank-${index + 1}`}
              >
                <div className="flex items-center gap-6">
                  <div className="flex-shrink-0 w-12 text-center">
                    {getRankIcon(index)}
                  </div>

                  <div className="flex-shrink-0">
                    {leader.picture ? (
                      <img
                        src={leader.picture}
                        alt={leader.name}
                        className="w-14 h-14 rounded-full border-2 border-white/10"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-bold">
                        {leader.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="font-bold text-lg flex items-center gap-2">
                      {leader.name}
                      {leader.user_id === user.user_id && (
                        <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">You</span>
                      )}
                    </div>
                    <div className="text-sm text-zinc-400">
                      {sortBy === 'coins' ? (
                        <span>{leader.coins} coins earned</span>
                      ) : (
                        <span>{leader.tasks_completed} tasks completed</span>
                      )}
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {sortBy === 'coins' ? (
                      <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-4 py-2">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="font-bold text-2xl" style={{fontFamily: 'JetBrains Mono'}}>
                          {leader.coins}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="font-bold text-2xl" style={{fontFamily: 'JetBrains Mono'}}>
                          {leader.tasks_completed}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default Leaderboard;