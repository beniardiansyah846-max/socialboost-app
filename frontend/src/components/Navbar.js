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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-[#7C3AED]" />
            <span className="font-bold text-lg sm:text-xl" style={{fontFamily: 'Outfit'}}>SocialBoost</span>
          </Link>

          {/* Desktop Navigation */}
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

          {/* Right side controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10"
              data-testid="language-switcher"
              title={language === 'en' ? 'Switch to Indonesian' : 'Ganti ke English'}
            >
              <Globe className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400" />
              <span className="text-xs sm:text-sm font-semibold uppercase">{language}</span>
            </button>

            {/* Coin Balance */}
            <div className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full px-2 sm:px-4 py-1.5 sm:py-2" data-testid="coin-balance-display">
              <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 coin-pulse" />
              <span className="font-bold text-sm sm:text-base" style={{fontFamily: 'JetBrains Mono'}}>{user?.coins || 0}</span>
            </div>

            {/* Desktop Profile & Logout */}
            <div className="hidden md:flex items-center gap-2">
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

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/5"
              data-testid="mobile-menu-btn"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-white/5 pt-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                    data-testid={`mobile-nav-${item.label.toLowerCase().replace(' ', '-')}-link`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
              
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                data-testid="mobile-nav-profile-link"
              >
                <UserCircle className="w-5 h-5" />
                <span className="font-medium">{t('nav.profile')}</span>
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                data-testid="mobile-nav-logout-btn"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">{t('nav.logout')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;