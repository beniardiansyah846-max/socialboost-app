import { Link, useLocation } from 'react-router-dom';
import { Home, Coins, TrendingUp, Award, Users } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

function BottomNav() {
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { path: '/dashboard', icon: Home, label: t('nav.dashboard') },
    { path: '/earn', icon: Coins, label: t('nav.earnCoins') },
    { path: '/promote', icon: TrendingUp, label: t('nav.promote') },
    { path: '/leaderboard', icon: Award, label: t('nav.leaderboard') },
    { path: '/referrals', icon: Users, label: t('nav.referrals') },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-t border-white/5 safe-area-pb">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[60px] min-h-[60px] ${
                isActive
                  ? 'bg-purple-500/20 text-purple-300'
                  : 'text-zinc-500 hover:text-white active:scale-95'
              }`}
              data-testid={`bottom-nav-${item.label.toLowerCase().replace(' ', '-')}`}
            >
              <item.icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default BottomNav;
