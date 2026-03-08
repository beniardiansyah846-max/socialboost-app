from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime, timezone, timedelta
import uuid
import httpx
from passlib.context import CryptContext
from models import *
from auth import get_current_user, get_current_admin

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

COIN_REWARDS = {
    "follow": 5,
    "subscribe": 6,
    "like": 3,
    "comment": 8,
    "watch": 2
}

DAILY_REWARDS = {
    1: 5, 2: 10, 3: 15, 4: 20, 5: 25, 6: 30, 7: 50
}

TASK_COOLDOWN_SECONDS = 10

@api_router.post("/auth/register")
async def register(user_data: UserRegister, response: Response):
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    referral_code = f"{user_data.name.lower().replace(' ', '')[:8]}_{uuid.uuid4().hex[:6]}"
    
    hashed_password = pwd_context.hash(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hashed_password,
        "picture": None,
        "coins": 50,
        "tasks_completed": 0,
        "referral_code": referral_code,
        "referred_by": user_data.referral_code,
        "is_admin": False,
        "is_banned": False,
        "last_daily_reward": None,
        "daily_streak": 0,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(user_doc)
    
    if user_data.referral_code:
        referrer = await db.users.find_one({"referral_code": user_data.referral_code}, {"_id": 0})
        if referrer:
            await db.users.update_one(
                {"user_id": referrer["user_id"]},
                {"$inc": {"coins": 20}}
            )
            
            referral_doc = {
                "referral_id": f"ref_{uuid.uuid4().hex[:12]}",
                "referrer_id": referrer["user_id"],
                "referred_id": user_id,
                "coins_earned": 20,
                "created_at": datetime.now(timezone.utc)
            }
            await db.referrals.insert_one(referral_doc)
    
    session_token = f"session_{uuid.uuid4().hex}"
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    # Remove password and _id fields before returning
    if "password" in user_doc:
        del user_doc["password"]
    if "_id" in user_doc:
        del user_doc["_id"]
    return user_doc

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not pwd_context.verify(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user.get("is_banned", False):
        raise HTTPException(status_code=403, detail="User is banned")
    
    session_token = f"session_{uuid.uuid4().hex}"
    session_doc = {
        "user_id": user["user_id"],
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    del user["password"]
    return user

@api_router.post("/auth/google-callback")
async def google_callback(request: Request, response: Response):
    data = await request.json()
    session_id = data.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    async with httpx.AsyncClient() as http_client:
        auth_response = await http_client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        
        user_data = auth_response.json()
    
    existing_user = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": user_data["name"],
                "picture": user_data["picture"]
            }}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        referral_code = f"{user_data['name'].lower().replace(' ', '')[:8]}_{uuid.uuid4().hex[:6]}"
        
        user_doc = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data["picture"],
            "coins": 50,
            "tasks_completed": 0,
            "referral_code": referral_code,
            "referred_by": None,
            "is_admin": False,
            "is_banned": False,
            "last_daily_reward": None,
            "daily_streak": 0,
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_doc)
    
    session_token = user_data["session_token"]
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password": 0})
    return user

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    if "password" in user:
        del user["password"]
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/tasks")
async def get_tasks(request: Request, platform: str = None):
    user = await get_current_user(request)
    
    query = {"status": "active"}
    if platform:
        query["platform"] = platform
    
    tasks = await db.tasks.find(query, {"_id": 0}).to_list(100)
    
    completed_task_ids = await db.task_completions.find(
        {"user_id": user["user_id"]},
        {"_id": 0, "task_id": 1}
    ).to_list(1000)
    completed_ids = [tc["task_id"] for tc in completed_task_ids]
    
    for task in tasks:
        task["is_completed"] = task["task_id"] in completed_ids
        task["can_complete"] = task["total_completions"] < task["max_completions"]
    
    return tasks

@api_router.post("/tasks/{task_id}/complete")
async def complete_task(task_id: str, request: Request):
    user = await get_current_user(request)
    
    task = await db.tasks.find_one({"task_id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task["total_completions"] >= task["max_completions"]:
        raise HTTPException(status_code=400, detail="Task limit reached")
    
    existing_completion = await db.task_completions.find_one({
        "task_id": task_id,
        "user_id": user["user_id"]
    }, {"_id": 0})
    
    if existing_completion:
        raise HTTPException(status_code=400, detail="Task already completed")
    
    last_completion = await db.task_completions.find_one(
        {"user_id": user["user_id"]},
        {"_id": 0},
        sort=[("completed_at", -1)]
    )
    
    if last_completion:
        last_time = last_completion["completed_at"]
        if isinstance(last_time, str):
            last_time = datetime.fromisoformat(last_time)
        if last_time.tzinfo is None:
            last_time = last_time.replace(tzinfo=timezone.utc)
        
        time_diff = (datetime.now(timezone.utc) - last_time).total_seconds()
        if time_diff < TASK_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=429,
                detail=f"Please wait {int(TASK_COOLDOWN_SECONDS - time_diff)} seconds"
            )
    
    completion_doc = {
        "completion_id": f"comp_{uuid.uuid4().hex[:12]}",
        "task_id": task_id,
        "user_id": user["user_id"],
        "completed_at": datetime.now(timezone.utc)
    }
    await db.task_completions.insert_one(completion_doc)
    
    await db.tasks.update_one(
        {"task_id": task_id},
        {"$inc": {"total_completions": 1}}
    )
    
    coin_reward = task["coin_reward"]
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"coins": coin_reward, "tasks_completed": 1}}
    )
    
    if user.get("referred_by"):
        referrer = await db.users.find_one({"referral_code": user["referred_by"]}, {"_id": 0})
        if referrer:
            await db.users.update_one(
                {"user_id": referrer["user_id"]},
                {"$inc": {"coins": 5}}
            )
            
            await db.referrals.update_one(
                {"referrer_id": referrer["user_id"], "referred_id": user["user_id"]},
                {"$inc": {"coins_earned": 5}}
            )
    
    return {"coins_earned": coin_reward, "total_coins": user["coins"] + coin_reward}

@api_router.post("/promotions")
async def create_promotion(promotion_data: PromotionCreate, request: Request):
    user = await get_current_user(request)
    
    coin_cost = COIN_REWARDS.get(promotion_data.action_type.lower(), 5) * promotion_data.max_engagements
    
    if user["coins"] < coin_cost:
        raise HTTPException(status_code=400, detail="Insufficient coins")
    
    promotion_id = f"promo_{uuid.uuid4().hex[:12]}"
    promotion_doc = {
        "promotion_id": promotion_id,
        "user_id": user["user_id"],
        "platform": promotion_data.platform,
        "action_type": promotion_data.action_type,
        "target_url": promotion_data.target_url,
        "coin_cost": coin_cost,
        "total_engagements": 0,
        "max_engagements": promotion_data.max_engagements,
        "status": "pending",
        "created_at": datetime.now(timezone.utc)
    }
    await db.promotions.insert_one(promotion_doc)
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"coins": -coin_cost}}
    )
    
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    task_doc = {
        "task_id": task_id,
        "created_by": user["user_id"],
        "platform": promotion_data.platform,
        "action_type": promotion_data.action_type,
        "target_url": promotion_data.target_url,
        "coin_reward": COIN_REWARDS.get(promotion_data.action_type.lower(), 5),
        "total_completions": 0,
        "max_completions": promotion_data.max_engagements,
        "status": "pending",
        "created_at": datetime.now(timezone.utc)
    }
    await db.tasks.insert_one(task_doc)
    
    del promotion_doc["_id"]
    return promotion_doc

@api_router.get("/promotions/my")
async def get_my_promotions(request: Request):
    user = await get_current_user(request)
    promotions = await db.promotions.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(100)
    return promotions

@api_router.get("/daily-reward")
async def get_daily_reward(request: Request):
    user = await get_current_user(request)
    
    last_claim = user.get("last_daily_reward")
    current_streak = user.get("daily_streak", 0)
    
    if last_claim:
        if isinstance(last_claim, str):
            last_claim = datetime.fromisoformat(last_claim)
        if last_claim.tzinfo is None:
            last_claim = last_claim.replace(tzinfo=timezone.utc)
        
        hours_since = (datetime.now(timezone.utc) - last_claim).total_seconds() / 3600
        
        if hours_since < 24:
            return {"can_claim": False, "next_claim_hours": 24 - hours_since, "current_streak": current_streak}
        elif hours_since > 48:
            current_streak = 0
    
    return {"can_claim": True, "current_streak": current_streak}

@api_router.post("/daily-reward/claim")
async def claim_daily_reward(request: Request):
    user = await get_current_user(request)
    
    last_claim = user.get("last_daily_reward")
    current_streak = user.get("daily_streak", 0)
    
    if last_claim:
        if isinstance(last_claim, str):
            last_claim = datetime.fromisoformat(last_claim)
        if last_claim.tzinfo is None:
            last_claim = last_claim.replace(tzinfo=timezone.utc)
        
        hours_since = (datetime.now(timezone.utc) - last_claim).total_seconds() / 3600
        
        if hours_since < 24:
            raise HTTPException(status_code=400, detail="Daily reward already claimed")
        elif hours_since > 48:
            current_streak = 0
    
    new_streak = (current_streak % 7) + 1
    coins = DAILY_REWARDS.get(new_streak, 5)
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {
            "$set": {
                "last_daily_reward": datetime.now(timezone.utc),
                "daily_streak": new_streak
            },
            "$inc": {"coins": coins}
        }
    )
    
    reward_doc = {
        "reward_id": f"reward_{uuid.uuid4().hex[:12]}",
        "user_id": user["user_id"],
        "day": new_streak,
        "coins": coins,
        "claimed_at": datetime.now(timezone.utc)
    }
    await db.daily_rewards.insert_one(reward_doc)
    
    return {"day": new_streak, "coins": coins, "total_coins": user["coins"] + coins}

@api_router.get("/leaderboard")
async def get_leaderboard(sort_by: str = "coins"):
    if sort_by not in ["coins", "tasks_completed"]:
        sort_by = "coins"
    
    users = await db.users.find(
        {"is_banned": False},
        {"_id": 0, "user_id": 1, "name": 1, "picture": 1, "coins": 1, "tasks_completed": 1}
    ).sort(sort_by, -1).limit(100).to_list(100)
    
    return users

@api_router.get("/referrals/stats")
async def get_referral_stats(request: Request):
    user = await get_current_user(request)
    
    referrals = await db.referrals.find({"referrer_id": user["user_id"]}, {"_id": 0}).to_list(100)
    
    # Optimize: Batch query instead of N+1
    referred_ids = [ref["referred_id"] for ref in referrals]
    
    if referred_ids:
        users_cursor = db.users.find(
            {"user_id": {"$in": referred_ids}},
            {"_id": 0, "user_id": 1, "name": 1, "picture": 1, "tasks_completed": 1}
        )
        users_list = await users_cursor.to_list(100)
        users_map = {u["user_id"]: u for u in users_list}
        
        referred_users = []
        for ref in referrals:
            if ref["referred_id"] in users_map:
                referred_users.append({
                    **users_map[ref["referred_id"]],
                    "coins_earned": ref["coins_earned"],
                    "joined_at": ref["created_at"]
                })
    else:
        referred_users = []
    
    total_referrals = len(referrals)
    total_coins_earned = sum(ref["coins_earned"] for ref in referrals)
    
    return {
        "referral_code": user["referral_code"],
        "total_referrals": total_referrals,
        "total_coins_earned": total_coins_earned,
        "referred_users": referred_users
    }

@api_router.get("/admin/users")
async def admin_get_users(request: Request):
    await get_current_admin(request)
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.post("/admin/users/{user_id}/ban")
async def admin_ban_user(user_id: str, request: Request):
    await get_current_admin(request)
    result = await db.users.update_one({"user_id": user_id}, {"$set": {"is_banned": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User banned"}

@api_router.post("/admin/users/{user_id}/unban")
async def admin_unban_user(user_id: str, request: Request):
    await get_current_admin(request)
    result = await db.users.update_one({"user_id": user_id}, {"$set": {"is_banned": False}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User unbanned"}

@api_router.post("/admin/users/{user_id}/coins")
async def admin_adjust_coins(user_id: str, amount: int, request: Request):
    await get_current_admin(request)
    result = await db.users.update_one({"user_id": user_id}, {"$inc": {"coins": amount}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": f"Coins adjusted by {amount}"}

@api_router.post("/admin/tasks/{task_id}/approve")
async def admin_approve_task(task_id: str, request: Request):
    await get_current_admin(request)
    result = await db.tasks.update_one({"task_id": task_id}, {"$set": {"status": "active"}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    
    await db.promotions.update_one({"promotion_id": task_id.replace("task_", "promo_")}, {"$set": {"status": "active"}})
    
    return {"message": "Task approved"}

@api_router.delete("/admin/tasks/{task_id}")
async def admin_delete_task(task_id: str, request: Request):
    await get_current_admin(request)
    result = await db.tasks.delete_one({"task_id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

@api_router.get("/admin/stats")
async def admin_get_stats(request: Request):
    await get_current_admin(request)
    
    total_users = await db.users.count_documents({})
    total_tasks = await db.tasks.count_documents({})
    total_completions = await db.task_completions.count_documents({})
    total_promotions = await db.promotions.count_documents({})
    
    return {
        "total_users": total_users,
        "total_tasks": total_tasks,
        "total_completions": total_completions,
        "total_promotions": total_promotions
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
