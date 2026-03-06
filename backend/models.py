from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    coins: int = 50
    tasks_completed: int = 0
    referral_code: str
    referred_by: Optional[str] = None
    is_admin: bool = False
    is_banned: bool = False
    last_daily_reward: Optional[str] = None
    daily_streak: int = 0
    created_at: datetime

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime

class Task(BaseModel):
    task_id: str
    created_by: str
    platform: str
    action_type: str
    target_url: str
    coin_reward: int
    total_completions: int = 0
    max_completions: int
    status: str = "active"
    created_at: datetime

class TaskCompletion(BaseModel):
    completion_id: str
    task_id: str
    user_id: str
    completed_at: datetime

class Promotion(BaseModel):
    promotion_id: str
    user_id: str
    platform: str
    action_type: str
    target_url: str
    coin_cost: int
    total_engagements: int = 0
    max_engagements: int
    status: str = "active"
    created_at: datetime

class Referral(BaseModel):
    referral_id: str
    referrer_id: str
    referred_id: str
    coins_earned: int = 0
    created_at: datetime

class DailyReward(BaseModel):
    reward_id: str
    user_id: str
    day: int
    coins: int
    claimed_at: datetime

class UserRegister(BaseModel):
    email: str
    password: str
    name: str
    referral_code: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class TaskCreate(BaseModel):
    platform: str
    action_type: str
    target_url: str
    max_completions: int

class PromotionCreate(BaseModel):
    platform: str
    action_type: str
    target_url: str
    max_engagements: int