#!/bin/bash

# Create admin user and sample data for testing

echo "Creating admin user and sample tasks..."

mongosh --quiet --eval "
use('test_database');

// Create admin user
var adminId = 'admin_' + Date.now().toString().slice(-12);
db.users.insertOne({
  user_id: adminId,
  email: 'admin@socialboost.com',
  name: 'Admin User',
  password: '\$2b\$12\$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIrS19arSK',
  picture: null,
  coins: 1000,
  tasks_completed: 50,
  referral_code: 'admin_ref_' + Date.now().toString().slice(-6),
  referred_by: null,
  is_admin: true,
  is_banned: false,
  last_daily_reward: null,
  daily_streak: 0,
  created_at: new Date()
});
print('✓ Admin user created: admin@socialboost.com / password123');
print('  User ID: ' + adminId);

// Create sample user with coins
var userId = 'user_' + Date.now().toString().slice(-12);
db.users.insertOne({
  user_id: userId,
  email: 'demo@socialboost.com',
  name: 'Demo User',
  password: '\$2b\$12\$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIrS19arSK',
  picture: null,
  coins: 500,
  tasks_completed: 25,
  referral_code: 'demo_ref_' + Date.now().toString().slice(-6),
  referred_by: null,
  is_admin: false,
  is_banned: false,
  last_daily_reward: null,
  daily_streak: 0,
  created_at: new Date()
});
print('✓ Demo user created: demo@socialboost.com / password123');
print('  User ID: ' + userId);

// Create sample tasks
var sampleTasks = [
  {
    task_id: 'task_yt_sub_' + Date.now().toString().slice(-8),
    created_by: 'system',
    platform: 'youtube',
    action_type: 'subscribe',
    target_url: 'https://youtube.com/@emergentai',
    coin_reward: 6,
    total_completions: 0,
    max_completions: 100,
    status: 'active',
    created_at: new Date()
  },
  {
    task_id: 'task_tt_follow_' + Date.now().toString().slice(-8),
    created_by: 'system',
    platform: 'tiktok',
    action_type: 'follow',
    target_url: 'https://tiktok.com/@example',
    coin_reward: 5,
    total_completions: 0,
    max_completions: 50,
    status: 'active',
    created_at: new Date()
  },
  {
    task_id: 'task_fb_like_' + Date.now().toString().slice(-8),
    created_by: 'system',
    platform: 'facebook',
    action_type: 'like',
    target_url: 'https://facebook.com/example',
    coin_reward: 3,
    total_completions: 0,
    max_completions: 75,
    status: 'active',
    created_at: new Date()
  },
  {
    task_id: 'task_yt_like_' + Date.now().toString().slice(-8),
    created_by: 'system',
    platform: 'youtube',
    action_type: 'like',
    target_url: 'https://youtube.com/watch?v=example',
    coin_reward: 3,
    total_completions: 0,
    max_completions: 60,
    status: 'active',
    created_at: new Date()
  },
  {
    task_id: 'task_tt_like_' + Date.now().toString().slice(-8),
    created_by: 'system',
    platform: 'tiktok',
    action_type: 'like',
    target_url: 'https://tiktok.com/@example/video/123',
    coin_reward: 3,
    total_completions: 0,
    max_completions: 80,
    status: 'active',
    created_at: new Date()
  }
];

db.tasks.insertMany(sampleTasks);
print('✓ Created ' + sampleTasks.length + ' sample tasks');

print('\\n=== Setup Complete ===');
print('Admin Login: admin@socialboost.com / password123');
print('Demo Login: demo@socialboost.com / password123');
print('Sample tasks available for testing');
"

echo ""
echo "Database seeded successfully!"
