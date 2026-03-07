import requests
import sys
import time
from datetime import datetime

class SocialBoostAPITester:
    def __init__(self, base_url="https://social-coin-net.preview.emergentagent.com"):
        self.base_url = base_url
        self.session_token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.session = requests.Session()

    def run_test(self, name, method, endpoint, expected_status, data=None, cookies=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.session_token:
            headers['Authorization'] = f'Bearer {self.session_token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=headers, cookies=cookies)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=headers, cookies=cookies)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=headers, cookies=cookies)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_register(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if success and 'user_id' in response:
            self.user_data = response
            # Extract session token from cookies if available
            if 'session_token' in self.session.cookies:
                self.session_token = self.session.cookies['session_token']
            return True
        return False

    def test_login(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        
        if success and 'user_id' in response:
            self.user_data = response
            # Extract session token from cookies if available
            if 'session_token' in self.session.cookies:
                self.session_token = self.session.cookies['session_token']
            return True
        return False

    def test_get_me(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_tasks(self):
        """Test getting available tasks"""
        success, response = self.run_test(
            "Get Tasks",
            "GET",
            "tasks",
            200
        )
        return success, response if success else []

    def test_get_tasks_by_platform(self, platform):
        """Test getting tasks filtered by platform"""
        success, response = self.run_test(
            f"Get {platform} Tasks",
            "GET",
            f"tasks?platform={platform}",
            200
        )
        return success, response if success else []

    def test_create_promotion(self):
        """Test creating a promotion"""
        promotion_data = {
            "platform": "YouTube",
            "action_type": "subscribe",
            "target_url": "https://youtube.com/test",
            "max_engagements": 10
        }
        
        success, response = self.run_test(
            "Create Promotion",
            "POST",
            "promotions",
            200,
            data=promotion_data
        )
        return success, response

    def test_get_my_promotions(self):
        """Test getting user's promotions"""
        success, response = self.run_test(
            "Get My Promotions",
            "GET",
            "promotions/my",
            200
        )
        return success, response if success else []

    def test_complete_task(self, task_id):
        """Test completing a task"""
        success, response = self.run_test(
            f"Complete Task {task_id}",
            "POST",
            f"tasks/{task_id}/complete",
            200
        )
        return success, response

    def test_daily_reward_status(self):
        """Test getting daily reward status"""
        success, response = self.run_test(
            "Daily Reward Status",
            "GET",
            "daily-reward",
            200
        )
        return success, response

    def test_claim_daily_reward(self):
        """Test claiming daily reward"""
        success, response = self.run_test(
            "Claim Daily Reward",
            "POST",
            "daily-reward/claim",
            200
        )
        return success, response

    def test_leaderboard(self):
        """Test getting leaderboard"""
        success, response = self.run_test(
            "Get Leaderboard",
            "GET",
            "leaderboard",
            200
        )
        return success, response

    def test_leaderboard_by_tasks(self):
        """Test getting leaderboard sorted by tasks"""
        success, response = self.run_test(
            "Get Leaderboard by Tasks",
            "GET",
            "leaderboard?sort_by=tasks_completed",
            200
        )
        return success, response

    def test_referral_stats(self):
        """Test getting referral statistics"""
        success, response = self.run_test(
            "Get Referral Stats",
            "GET",
            "referrals/stats",
            200
        )
        return success, response

    def test_logout(self):
        """Test user logout"""
        success, response = self.run_test(
            "User Logout",
            "POST",
            "auth/logout",
            200
        )
        if success:
            self.session_token = None
            self.user_data = None
        return success

    def test_admin_endpoints(self):
        """Test admin endpoints (may fail if user is not admin)"""
        print("\n🔧 Testing Admin Endpoints (may fail if not admin)...")
        
        # Test get users
        self.run_test(
            "Admin Get Users",
            "GET",
            "admin/users",
            200
        )
        
        # Test get stats
        self.run_test(
            "Admin Get Stats",
            "GET",
            "admin/stats",
            200
        )

def main():
    print("🚀 Starting SocialBoost API Testing...")
    tester = SocialBoostAPITester()
    
    # Test 1: User Registration
    print("\n" + "="*50)
    print("PHASE 1: AUTHENTICATION TESTING")
    print("="*50)
    
    if not tester.test_register():
        print("❌ Registration failed, stopping tests")
        return 1
    
    # Store credentials for login test
    test_email = tester.user_data['email'] if tester.user_data else None
    test_password = "TestPass123!"
    
    # Test 2: Get current user info
    if not tester.test_get_me():
        print("❌ Get current user failed")
    
    # Test 3: Logout
    if not tester.test_logout():
        print("❌ Logout failed")
    
    # Test 4: Login with registered credentials
    if test_email and not tester.test_login(test_email, test_password):
        print("❌ Login failed, stopping tests")
        return 1
    
    # Test 5: Get current user info after login
    if not tester.test_get_me():
        print("❌ Get current user after login failed")
    
    # Test 6: Tasks and Promotions
    print("\n" + "="*50)
    print("PHASE 2: TASKS AND PROMOTIONS TESTING")
    print("="*50)
    
    # Get available tasks
    tasks_success, tasks = tester.test_get_tasks()
    if not tasks_success:
        print("❌ Get tasks failed")
    
    # Test platform filtering
    for platform in ["YouTube", "TikTok", "Facebook"]:
        tester.test_get_tasks_by_platform(platform)
    
    # Create a promotion (this will also create a task)
    promo_success, promo_data = tester.test_create_promotion()
    if promo_success:
        print(f"✅ Created promotion: {promo_data.get('promotion_id', 'Unknown')}")
    
    # Get user's promotions
    tester.test_get_my_promotions()
    
    # Test 7: Task Completion (if tasks available)
    print("\n" + "="*50)
    print("PHASE 3: TASK COMPLETION TESTING")
    print("="*50)
    
    if tasks_success and tasks and len(tasks) > 0:
        # Try to complete the first available task
        first_task = tasks[0]
        task_id = first_task.get('task_id')
        if task_id:
            complete_success, complete_data = tester.test_complete_task(task_id)
            if complete_success:
                print(f"✅ Completed task, earned {complete_data.get('coins_earned', 0)} coins")
                
                # Test cooldown - try to complete another task immediately
                print("\n🕐 Testing task cooldown...")
                time.sleep(1)  # Small delay
                cooldown_success, cooldown_data = tester.test_complete_task(task_id)
                if not cooldown_success:
                    print("✅ Cooldown mechanism working correctly")
                else:
                    print("⚠️ Warning: Cooldown mechanism may not be working")
    
    # Test 8: Daily Rewards
    print("\n" + "="*50)
    print("PHASE 4: DAILY REWARDS TESTING")
    print("="*50)
    
    reward_status_success, reward_status = tester.test_daily_reward_status()
    if reward_status_success and reward_status.get('can_claim', False):
        claim_success, claim_data = tester.test_claim_daily_reward()
        if claim_success:
            print(f"✅ Claimed daily reward: {claim_data.get('coins', 0)} coins")
    
    # Test 9: Social Features
    print("\n" + "="*50)
    print("PHASE 5: SOCIAL FEATURES TESTING")
    print("="*50)
    
    tester.test_leaderboard()
    tester.test_leaderboard_by_tasks()
    tester.test_referral_stats()
    
    # Test 10: Admin Features (optional)
    print("\n" + "="*50)
    print("PHASE 6: ADMIN FEATURES TESTING")
    print("="*50)
    
    tester.test_admin_endpoints()
    
    # Final logout
    tester.test_logout()
    
    # Print final results
    print("\n" + "="*60)
    print("FINAL TEST RESULTS")
    print("="*60)
    print(f"📊 Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️ {failed_tests} test(s) failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())