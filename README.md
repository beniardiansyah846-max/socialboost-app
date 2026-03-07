# SocialBoost - Social Media Exchange Platform

A premium social media exchange platform where users can gain engagement (followers, subscribers, likes, comments) by completing tasks from other users.

## 🚀 Features

### Core Features
- **Multi-Platform Support**: YouTube, TikTok, and Facebook
- **Task System**: Complete tasks to earn coins
- **Promotion System**: Spend coins to promote your accounts
- **Daily Rewards**: Login daily for bonus coins (increasing rewards up to day 7)
- **Referral System**: Earn 20 coins per referral + 5 coins per task they complete
- **Leaderboard**: Compete with other users
- **Anti-Spam Protection**: 10-second cooldown between task completions

### Authentication
- Email/Password registration and login
- Google OAuth integration (Emergent Auth)
- Secure session management with httpOnly cookies
- 7-day session expiration

### Coin System
**Starting Balance**: 50 coins for new users

**Task Rewards**:
- Follow: 5 coins
- Subscribe: 6 coins
- Like: 3 coins
- Comment: 8 coins
- Watch: 2 coins

**Referral Rewards**:
- 20 coins when someone registers with your link
- 5 coins every time they complete a task

**Daily Rewards**:
- Day 1: 5 coins
- Day 2: 10 coins
- Day 3: 15 coins
- Day 4: 20 coins
- Day 5: 25 coins
- Day 6: 30 coins
- Day 7: 50 coins

### Admin Panel
- View all users and statistics
- Ban/unban users
- Adjust user coins
- Approve or delete tasks
- View platform-wide statistics

## 🛠️ Tech Stack

**Frontend**:
- React 19
- Tailwind CSS
- Framer Motion (animations)
- Shadcn/UI components
- Canvas Confetti
- Lucide React icons
- Axios

**Backend**:
- FastAPI
- Python 3.11
- Motor (async MongoDB driver)
- Passlib (password hashing)
- PyJWT (session tokens)

**Database**:
- MongoDB

## 📦 Installation

The application is already running in the Emergent environment:
- Frontend: https://social-coin-net.preview.emergentagent.com
- Backend: Running on port 8001 internally

## 🔑 Test Accounts

### Admin Account
- Email: `admin@socialboost.com`
- Password: `password123`
- Features: Full admin access, 1000 coins

### Demo Account
- Email: `demo@socialboost.com`
- Password: `password123`
- Features: Regular user, 500 coins

## 🎨 Design

The platform features a modern dark theme with:
- **Theme**: Electric Obsidian
- **Primary Colors**: Purple (#7C3AED) and Pink (#EC4899)
- **Typography**: 
  - Headings: Outfit (bold, geometric)
  - Body: Manrope (clean, legible)
  - Numbers/Stats: JetBrains Mono
- **Visual Style**: Glassmorphism with glow effects

## 📱 Pages

1. **Landing Page** (`/`): Hero section, features, platform showcase
2. **Login** (`/login`): Email/password and Google OAuth
3. **Register** (`/register`): Account creation with referral support
4. **Dashboard** (`/dashboard`): Overview, stats, quick actions
5. **Earn Coins** (`/earn`): Browse and complete tasks
6. **Promote** (`/promote`): Create promotions for your accounts
7. **Leaderboard** (`/leaderboard`): Top users by coins or tasks
8. **Referrals** (`/referrals`): Your referral link and stats
9. **Profile** (`/profile`): User information and settings
10. **Admin Panel** (`/admin`): Platform management (admin only)

## 🔒 Security

- Password hashing with bcrypt
- HttpOnly cookies for session management
- Protected routes with authentication middleware
- Admin-only endpoints with role verification
- CORS configuration for secure cross-origin requests
- Anti-spam cooldown system

## 📊 Database Schema

### Collections:
- `users`: User accounts and profiles
- `user_sessions`: Active sessions
- `tasks`: Available tasks for completion
- `task_completions`: Completed task records
- `promotions`: User-created promotions
- `referrals`: Referral tracking
- `daily_rewards`: Daily reward claims

## 🚦 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/google-callback` - Google OAuth callback
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Tasks
- `GET /api/tasks` - List available tasks
- `POST /api/tasks/{task_id}/complete` - Complete a task

### Promotions
- `POST /api/promotions` - Create promotion
- `GET /api/promotions/my` - Get user's promotions

### Daily Rewards
- `GET /api/daily-reward` - Check reward status
- `POST /api/daily-reward/claim` - Claim daily reward

### Leaderboard
- `GET /api/leaderboard` - Get top users

### Referrals
- `GET /api/referrals/stats` - Get referral statistics

### Admin (Protected)
- `GET /api/admin/users` - List all users
- `POST /api/admin/users/{user_id}/ban` - Ban user
- `POST /api/admin/users/{user_id}/unban` - Unban user
- `POST /api/admin/users/{user_id}/coins` - Adjust coins
- `POST /api/admin/tasks/{task_id}/approve` - Approve task
- `DELETE /api/admin/tasks/{task_id}` - Delete task
- `GET /api/admin/stats` - Platform statistics

## 🎯 Future Enhancements

Consider adding:
- Email verification for new accounts
- Password reset functionality
- Two-factor authentication
- Task categories and advanced filtering
- User reputation system
- Automated task verification
- Payment integration for purchasing coins
- Mobile app (React Native)
- Real-time notifications (WebSockets)
- Advanced analytics dashboard
- Social media API integrations for automatic verification

## 📄 License

Built with Emergent Agent E1.

## 🙏 Credits

- Design inspired by modern social platforms
- Icons: Lucide React and Phosphor Icons
- UI Components: Shadcn/UI
- Authentication: Emergent Auth integration
