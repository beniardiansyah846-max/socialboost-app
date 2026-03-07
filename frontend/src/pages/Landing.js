import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Youtube, Heart, MessageCircle, Users, TrendingUp, Gift, Award, Zap, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';

function Landing() {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-hidden">
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-2xl w-full mx-auto px-6">
        <div className="glass-card rounded-full px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#7C3AED]" />
            <span className="font-bold text-xl" style={{fontFamily: 'Outfit'}}>SocialBoost</span>
          </div>
          <div className="flex gap-3 items-center">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-all"
              data-testid="landing-language-switcher"
              title={language === 'en' ? 'Switch to Indonesian' : 'Ganti ke English'}
            >
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold uppercase">{language}</span>
            </button>
            <Link to="/login">
              <Button variant="ghost" className="text-white hover:text-white/80" data-testid="nav-login-btn">{t('nav.login')}</Button>
            </Link>
            <Link to="/register">
              <Button className="btn-primary" data-testid="nav-register-btn">{t('nav.getStarted')}</Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center justify-center px-6 pt-24">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 via-transparent to-pink-900/10" />
        
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>
              Grow Your Social Media
              <span className="block text-gradient mt-2">The Smart Way</span>
            </h1>
            <p className="text-lg text-zinc-400 mb-8 leading-relaxed">
              Exchange engagement with real users. Complete tasks, earn coins, and promote your own social media accounts on YouTube, TikTok, and Facebook.
            </p>
            <div className="flex gap-4">
              <Link to="/register">
                <Button className="btn-primary text-lg px-10 py-6" data-testid="hero-get-started-btn">
                  Start Earning Now
                </Button>
              </Link>
              <Button variant="outline" className="text-lg px-8 py-6 bg-white/10 border-white/10 hover:bg-white/20" data-testid="hero-learn-more-btn">
                Learn More
              </Button>
            </div>
            <div className="flex gap-8 mt-12">
              <div>
                <div className="text-3xl font-bold text-gradient" style={{fontFamily: 'Outfit'}}>50K+</div>
                <div className="text-sm text-zinc-500">Active Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gradient" style={{fontFamily: 'Outfit'}}>2M+</div>
                <div className="text-sm text-zinc-500">Tasks Completed</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gradient" style={{fontFamily: 'Outfit'}}>100%</div>
                <div className="text-sm text-zinc-500">Real Users</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <img
              src="https://images.unsplash.com/photo-1758874384148-8f8c60b0ba1d?crop=entropy&cs=srgb&fm=jpg&q=85"
              alt="Happy vlogger broadcasting live"
              className="rounded-2xl shadow-2xl"
            />
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16" style={{fontFamily: 'Outfit'}}>
            How It <span className="text-gradient">Works</span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: 'Complete Tasks', desc: 'Follow, like, subscribe, and comment on other users content' },
              { icon: TrendingUp, title: 'Earn Coins', desc: 'Get rewarded with coins for every task you complete' },
              { icon: Heart, title: 'Promote Yourself', desc: 'Spend coins to promote your own social media accounts' }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl p-8 hover:border-purple-500/30 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3" style={{fontFamily: 'Outfit'}}>{item.title}</h3>
                <p className="text-zinc-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-zinc-900/20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16" style={{fontFamily: 'Outfit'}}>
            Supported <span className="text-gradient">Platforms</span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'YouTube', icon: '🎥', color: 'from-red-500 to-red-600', tasks: 'Subscribe, Like, Comment' },
              { name: 'TikTok', icon: '🎵', color: 'from-cyan-500 to-blue-600', tasks: 'Follow, Like, Comment' },
              { name: 'Facebook', icon: '👍', color: 'from-blue-500 to-blue-700', tasks: 'Follow, Like, Comment' }
            ].map((platform, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl p-8 text-center hover:scale-105 transition-transform duration-300"
              >
                <div className={`text-6xl mb-4`}>{platform.icon}</div>
                <h3 className="text-2xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>{platform.name}</h3>
                <p className="text-zinc-400 text-sm">{platform.tasks}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16" style={{fontFamily: 'Outfit'}}>
            Extra <span className="text-gradient">Features</span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Gift, title: 'Daily Rewards', desc: 'Login daily to claim bonus coins' },
              { icon: Users, title: 'Referral System', desc: 'Earn 20 coins per referral' },
              { icon: Award, title: 'Leaderboard', desc: 'Compete with other users' },
              { icon: Zap, title: 'Instant Payouts', desc: 'Get coins immediately' }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-card rounded-xl p-6 hover:border-pink-500/30 transition-all"
              >
                <feature.icon className="w-10 h-10 text-purple-400 mb-4" />
                <h4 className="font-bold mb-2" style={{fontFamily: 'Outfit'}}>{feature.title}</h4>
                <p className="text-sm text-zinc-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>
              Ready to <span className="text-gradient">Boost Your Socials?</span>
            </h2>
            <p className="text-lg text-zinc-400 mb-8">
              Join thousands of creators and businesses growing their social media presence organically.
            </p>
            <Link to="/register">
              <Button className="btn-primary text-lg px-12 py-6" data-testid="cta-register-btn">
                Get Started Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center text-zinc-500">
          <p>&copy; 2025 SocialBoost. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;