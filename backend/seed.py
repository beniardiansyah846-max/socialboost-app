from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
from passlib.context import CryptContext
import os
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Sample tasks for seeding
SAMPLE_TASKS = [
    {
        "platform": "youtube",
        "action_type": "subscribe",
        "target_url": "https://youtube.com/@emergentai",
        "coin_reward": 6,
        "max_completions": 100,
        "description": "Subscribe to Emergent AI YouTube Channel"
    },
    {
        "platform": "youtube",
        "action_type": "like",
        "target_url": "https://youtube.com/watch?v=example1",
        "coin_reward": 3,
        "max_completions": 150,
        "description": "Like this YouTube video"
    },
    {
        "platform": "tiktok",
        "action_type": "follow",
        "target_url": "https://tiktok.com/@example_account",
        "coin_reward": 5,
        "max_completions": 120,
        "description": "Follow this TikTok account"
    },
    {
        "platform": "tiktok",
        "action_type": "like",
        "target_url": "https://tiktok.com/@example/video/123456",
        "coin_reward": 3,
        "max_completions": 200,
        "description": "Like this TikTok video"
    },
    {
        "platform": "facebook",
        "action_type": "follow",
        "target_url": "https://facebook.com/examplepage",
        "coin_reward": 5,
        "max_completions": 100,
        "description": "Follow this Facebook page"
    },
    {
        "platform": "facebook",
        "action_type": "like",
        "target_url": "https://facebook.com/examplepost",
        "coin_reward": 3,
        "max_completions": 180,
        "description": "Like this Facebook post"
    },
    {
        "platform": "youtube",
        "action_type": "comment",
        "target_url": "https://youtube.com/watch?v=example2",
        "coin_reward": 8,
        "max_completions": 50,
        "description": "Comment on this YouTube video"
    }
]

async def seed_database(db):
    """
    Seed database with initial data if collections are empty.
    This function is idempotent - safe to run multiple times.
    """
    
    print("🌱 Checking database seed status...")
    
    # Check if seeding has been done before
    seed_status = await db.system_metadata.find_one({"_id": "seed_status"})
    
    if seed_status and seed_status.get("completed"):
        print("✅ Database already seeded. Skipping...")
        return
    
    # Seed admin user if users collection is empty
    users_count = await db.users.count_documents({})
    
    if users_count == 0:
        print("👤 Creating default admin user...")
        
        admin_user = {
            "user_id": f"admin_{uuid.uuid4().hex[:12]}",
            "email": "admin@socialboost.com",
            "name": "Admin",
            "password": pwd_context.hash("admin123"),
            "picture": None,
            "coins": 10000,
            "tasks_completed": 0,
            "referral_code": f"admin_{uuid.uuid4().hex[:6]}",
            "referred_by": None,
            "is_admin": True,
            "is_banned": False,
            "last_daily_reward": None,
            "daily_streak": 0,
            "created_at": datetime.now(timezone.utc)
        }
        
        await db.users.insert_one(admin_user)
        print(f"✅ Admin user created: admin@socialboost.com / admin123")
        print(f"   Coins: 10000 | Role: Admin")
    
    # Seed sample tasks if tasks collection is empty
    tasks_count = await db.tasks.count_documents({})
    
    if tasks_count == 0:
        print("📋 Creating sample tasks...")
        
        tasks_to_insert = []
        for task_data in SAMPLE_TASKS:
            task = {
                "task_id": f"task_{uuid.uuid4().hex[:12]}",
                "created_by": "system",
                "platform": task_data["platform"],
                "action_type": task_data["action_type"],
                "target_url": task_data["target_url"],
                "coin_reward": task_data["coin_reward"],
                "total_completions": 0,
                "max_completions": task_data["max_completions"],
                "status": "active",
                "description": task_data.get("description", ""),
                "created_at": datetime.now(timezone.utc)
            }
            tasks_to_insert.append(task)
        
        await db.tasks.insert_many(tasks_to_insert)
        print(f"✅ Created {len(tasks_to_insert)} sample tasks")
        print(f"   Platforms: YouTube ({sum(1 for t in tasks_to_insert if t['platform'] == 'youtube')}), "
              f"TikTok ({sum(1 for t in tasks_to_insert if t['platform'] == 'tiktok')}), "
              f"Facebook ({sum(1 for t in tasks_to_insert if t['platform'] == 'facebook')})")
    
    # Mark seeding as completed
    await db.system_metadata.update_one(
        {"_id": "seed_status"},
        {"$set": {"completed": True, "seeded_at": datetime.now(timezone.utc)}},
        upsert=True
    )
    
    print("🎉 Database seeding completed successfully!")
    print("")

async def ensure_indexes(db):
    """
    Create necessary indexes for better query performance.
    """
    print("🔍 Ensuring database indexes...")
    
    # Users indexes
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("email", unique=True)
    await db.users.create_index("referral_code", unique=True)
    await db.users.create_index("is_admin")
    
    # Tasks indexes
    await db.tasks.create_index("task_id", unique=True)
    await db.tasks.create_index("platform")
    await db.tasks.create_index("status")
    await db.tasks.create_index([("status", 1), ("platform", 1)])
    
    # Task completions indexes
    await db.task_completions.create_index([("user_id", 1), ("task_id", 1)], unique=True)
    await db.task_completions.create_index("user_id")
    await db.task_completions.create_index("task_id")
    
    # User sessions indexes
    await db.user_sessions.create_index("session_token", unique=True)
    await db.user_sessions.create_index("user_id")
    await db.user_sessions.create_index("expires_at")
    
    # Referrals indexes
    await db.referrals.create_index("referrer_id")
    await db.referrals.create_index("referred_id")
    
    print("✅ Database indexes created")

async def init_database():
    """
    Initialize database with seeding and indexes.
    Call this on server startup.
    """
    mongo_url = os.environ.get('MONGO_URL')
    db_name = os.environ.get('DB_NAME')
    
    if not mongo_url:
        print("⚠️  MONGO_URL not found in environment variables")
        return
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    try:
        # Seed database
        await seed_database(db)
        
        # Ensure indexes
        await ensure_indexes(db)
        
    except Exception as e:
        print(f"❌ Error during database initialization: {e}")
    finally:
        client.close()
