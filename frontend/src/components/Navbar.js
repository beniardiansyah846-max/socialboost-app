import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Coins, TrendingUp, Award, Users, UserCircle, Shield, LogOut, Zap, Globe, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Navbar({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: Home, label: t('nav.dashboard') },
    { path: '/earn', icon: Coins, label: t('nav.earnCoins') },
    { path: '/promote', icon: TrendingUp, label: t('nav.promote') },
    { path: '/leaderboard', icon: Award, label: t('nav.leaderboard') },
    { path: '/referrals', icon: Users, label: t('nav.referrals') },
  ];

  if (user?.is_admin) {
    navItems.push({ path: '/admin', icon: Shield, label: t('nav.admin') });
  }

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      toast.success(t('toast.logoutSuccess'));
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#7C3AED]" />
            <span className="font-bold text-xl" style={{fontFamily: 'Outfit'}}>SocialBoost</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}-link`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10"
              data-testid="language-switcher"
              title={language === 'en' ? 'Switch to Indonesian' : 'Ganti ke English'}
            >
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold uppercase">{language}</span>
            </button>

            <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full px-4 py-2" data-testid="coin-balance-display">
              <Coins className="w-5 h-5 text-yellow-400 coin-pulse" />
              <span className="font-bold" style={{fontFamily: 'JetBrains Mono'}}>{user?.coins || 0}</span>
            </div>

            <Link to="/profile">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                data-testid="profile-btn"
              >
                {user?.picture ? (
                  <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                ) : (
                  <UserCircle className="w-6 h-6" />
                )}
              </Button>
            </Link>

            <Button
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="rounded-full"
              data-testid="logout-btn"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;