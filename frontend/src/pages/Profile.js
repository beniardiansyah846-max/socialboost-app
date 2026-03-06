import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { UserCircle, Mail, Calendar, Award, Coins, LogOut } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Profile() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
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
    <div className="min-h-screen bg-[#050505] pb-12" data-testid="profile-page">
      <Navbar user={user} />
      
      <div className="max-w-4xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8 mb-8"
        >
          <div className="flex items-center gap-6 mb-8">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="w-24 h-24 rounded-full border-4 border-purple-500/30"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
                {user.name}
              </h1>
              <div className="flex items-center gap-2 text-zinc-400">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 bg-zinc-900/40 rounded-xl border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <Coins className="w-6 h-6 text-yellow-400" />
                <h3 className="font-semibold text-lg">Total Coins</h3>
              </div>
              <div className="text-4xl font-bold text-gradient" style={{fontFamily: 'Outfit'}}>
                {user.coins}
              </div>
            </div>

            <div className="p-6 bg-zinc-900/40 rounded-xl border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-6 h-6 text-green-400" />
                <h3 className="font-semibold text-lg">Tasks Completed</h3>
              </div>
              <div className="text-4xl font-bold" style={{fontFamily: 'Outfit'}}>
                {user.tasks_completed}
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span className="text-zinc-400">Member since</span>
              <span className="text-white font-semibold">
                {new Date(user.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>

          {user.is_admin && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="text-sm font-semibold text-red-300">
                🛡️ Admin Account
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>Account Settings</h2>
          
          <div className="space-y-4">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full justify-start bg-red-500/10 border-red-500/30 text-red-300 hover:bg-red-500/20"
              data-testid="logout-profile-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Profile;