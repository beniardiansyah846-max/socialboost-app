import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { TrendingUp, Coins, ExternalLink, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COIN_COSTS = {
  follow: 5,
  subscribe: 6,
  like: 3,
  comment: 8,
  watch: 2
};

function Promote() {
  const [user, setUser] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [platform, setPlatform] = useState('youtube');
  const [actionType, setActionType] = useState('subscribe');
  const [targetUrl, setTargetUrl] = useState('');
  const [maxEngagements, setMaxEngagements] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchPromotions();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchPromotions = async () => {
    try {
      const response = await axios.get(`${API}/promotions/my`, { withCredentials: true });
      setPromotions(response.data);
    } catch (error) {
      console.error('Failed to fetch promotions:', error);
    }
  };

  const calculateCost = () => {
    return COIN_COSTS[actionType] * maxEngagements;
  };

  const handleCreatePromotion = async (e) => {
    e.preventDefault();
    
    const cost = calculateCost();
    if (user.coins < cost) {
      toast.error('Insufficient coins');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API}/promotions`,
        {
          platform,
          action_type: actionType,
          target_url: targetUrl,
          max_engagements: maxEngagements
        },
        { withCredentials: true }
      );

      toast.success('Promotion created! Pending admin approval.');
      setTargetUrl('');
      setMaxEngagements(10);
      fetchUser();
      fetchPromotions();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create promotion');
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-[#050505] pb-12" data-testid="promote-page">
      <Navbar user={user} />
      
      <div className="max-w-7xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
            Promote Your <span className="text-gradient">Accounts</span>
          </h1>
          <p className="text-zinc-400">Spend coins to boost your social media presence</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-2xl p-8"
          >
            <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>Create Promotion</h2>
            
            <form onSubmit={handleCreatePromotion} className="space-y-6">
              <div>
                <Label className="text-white">Platform</Label>
                <Select value={platform} onValueChange={setPlatform}>
                  <SelectTrigger className="mt-2 bg-zinc-950/50 border-zinc-800" data-testid="platform-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">🎥 YouTube</SelectItem>
                    <SelectItem value="tiktok">🎵 TikTok</SelectItem>
                    <SelectItem value="facebook">👍 Facebook</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-white">Action Type</Label>
                <Select value={actionType} onValueChange={setActionType}>
                  <SelectTrigger className="mt-2 bg-zinc-950/50 border-zinc-800" data-testid="action-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="subscribe">Subscribe (6 coins each)</SelectItem>
                    <SelectItem value="follow">Follow (5 coins each)</SelectItem>
                    <SelectItem value="like">Like (3 coins each)</SelectItem>
                    <SelectItem value="comment">Comment (8 coins each)</SelectItem>
                    <SelectItem value="watch">Watch (2 coins each)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="target-url" className="text-white">Target URL</Label>
                <Input
                  id="target-url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="mt-2 bg-zinc-950/50 border-zinc-800 focus:border-purple-500"
                  placeholder="https://youtube.com/..."
                  required
                  data-testid="target-url-input"
                />
              </div>

              <div>
                <Label htmlFor="max-engagements" className="text-white">Number of Engagements</Label>
                <Input
                  id="max-engagements"
                  type="number"
                  min="1"
                  max="1000"
                  value={maxEngagements}
                  onChange={(e) => setMaxEngagements(parseInt(e.target.value))}
                  className="mt-2 bg-zinc-950/50 border-zinc-800 focus:border-purple-500"
                  required
                  data-testid="max-engagements-input"
                />
              </div>

              <div className="glass-card rounded-xl p-4 bg-purple-500/5 border-purple-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-zinc-400">Total Cost:</span>
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-yellow-400" />
                    <span className="text-2xl font-bold" style={{fontFamily: 'JetBrains Mono'}}>
                      {calculateCost()}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-zinc-500">
                  Your balance: {user.coins} coins
                </div>
              </div>

              <Button
                type="submit"
                className="w-full btn-primary h-12"
                disabled={loading || user.coins < calculateCost()}
                data-testid="create-promotion-btn"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
                ) : (
                  'Create Promotion'
                )}
              </Button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-2xl p-8"
          >
            <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>My Promotions</h2>
            
            {promotions.length === 0 ? (
              <div className="text-center py-12">
                <TrendingUp className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
                <p className="text-zinc-500">No promotions yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {promotions.map((promo) => (
                  <div
                    key={promo.promotion_id}
                    className="p-4 bg-zinc-900/40 rounded-xl border border-white/5"
                    data-testid={`promotion-${promo.promotion_id}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="capitalize font-semibold">{promo.action_type}</span>
                        <span className="text-zinc-500">•</span>
                        <span className="capitalize text-zinc-400">{promo.platform}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        promo.status === 'active'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'
                      }`}>
                        {promo.status}
                      </span>
                    </div>
                    
                    <div className="text-sm text-zinc-400 mb-3 truncate">
                      <ExternalLink className="w-3 h-3 inline mr-1" />
                      {promo.target_url}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-500">
                        {promo.total_engagements}/{promo.max_engagements} completed
                      </span>
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-300">{promo.coin_cost}</span>
                      </div>
                    </div>
                    
                    <div className="w-full bg-zinc-800 rounded-full h-2 mt-3">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                        style={{ width: `${(promo.total_engagements / promo.max_engagements) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <div className="mt-8 glass-card rounded-xl p-4 border-dashed border-zinc-700 bg-zinc-900/20 text-center" data-testid="ad-container-promote">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Advertisement</span>
          <div className="text-zinc-600 py-8">Ad Space</div>
        </div>
      </div>
    </div>
  );
}

export default Promote;