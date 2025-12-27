import requests
import sys
import json
from datetime import datetime, timezone, timedelta
import uuid

class AppNestAPITester:
    def __init__(self, base_url="https://quick-app-forge-3.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session_token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                except:
                    details += f", Response: {response.text[:100]}..."
            else:
                details += f", Expected: {expected_status}"
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Error: {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def create_test_session(self):
        """Create test user and session using MongoDB directly"""
        print("\n🔧 Creating test user and session...")
        
        # Generate test data
        timestamp = int(datetime.now().timestamp())
        self.user_id = f"test-user-{timestamp}"
        self.session_token = f"test_session_{timestamp}"
        
        # Note: In a real test environment, we would insert into MongoDB
        # For now, we'll use a mock session token and test without auth first
        print(f"   User ID: {self.user_id}")
        print(f"   Session Token: {self.session_token}")
        
        return True

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n" + "="*50)
        print("TESTING HEALTH ENDPOINTS")
        print("="*50)
        
        # Test root endpoint
        self.run_test("Root endpoint", "GET", "", 200)
        
        # Test health endpoint
        self.run_test("Health endpoint", "GET", "health", 200)

    def test_templates_api(self):
        """Test templates API (public endpoint)"""
        print("\n" + "="*50)
        print("TESTING TEMPLATES API")
        print("="*50)
        
        # Test get templates
        success, templates_data = self.run_test("Get templates", "GET", "templates", 200)
        
        if success and templates_data:
            print(f"   Found {len(templates_data)} templates")
            
            # Test get specific template
            if len(templates_data) > 0:
                template_id = templates_data[0].get('template_id')
                if template_id:
                    self.run_test("Get specific template", "GET", f"templates/{template_id}", 200)

    def test_auth_endpoints_without_session(self):
        """Test auth endpoints without valid session (should fail)"""
        print("\n" + "="*50)
        print("TESTING AUTH ENDPOINTS (WITHOUT SESSION)")
        print("="*50)
        
        # Test /auth/me without session (should return 401)
        self.run_test("Get current user (no auth)", "GET", "auth/me", 401)
        
        # Test protected projects endpoint (should return 401)
        self.run_test("Get projects (no auth)", "GET", "projects", 401)

    def test_ai_endpoints_without_session(self):
        """Test AI endpoints without session (should fail)"""
        print("\n" + "="*50)
        print("TESTING AI ENDPOINTS (WITHOUT SESSION)")
        print("="*50)
        
        # Test AI app generation without auth
        self.run_test(
            "AI generate app (no auth)", 
            "POST", 
            "ai/generate-app", 
            401,
            data={"prompt": "Create a simple todo app"}
        )
        
        # Test AI image generation without auth
        self.run_test(
            "AI generate image (no auth)", 
            "POST", 
            "ai/generate-image", 
            401,
            data={"prompt": "A beautiful sunset", "style": "modern"}
        )

    def test_community_endpoint(self):
        """Test community endpoint (public)"""
        print("\n" + "="*50)
        print("TESTING COMMUNITY ENDPOINT")
        print("="*50)
        
        self.run_test("Get community projects", "GET", "community", 200)

    def test_with_mock_session(self):
        """Test with a mock session token"""
        print("\n" + "="*50)
        print("TESTING WITH MOCK SESSION")
        print("="*50)
        
        # Set a mock session token
        self.session_token = "mock_session_token_123"
        
        # These should return 401 since the session is not valid
        self.run_test("Get current user (mock session)", "GET", "auth/me", 401)
        self.run_test("Get projects (mock session)", "GET", "projects", 401)

    def test_with_real_session(self):
        """Test with the provided real session token"""
        print("\n" + "="*50)
        print("TESTING WITH REAL SESSION TOKEN")
        print("="*50)
        
        # Set the real session token provided by main agent
        self.session_token = "fresh_session_token_12345"
        
        # Test authenticated endpoints
        success, user_data = self.run_test("Get current user (real session)", "GET", "auth/me", 200)
        
        if success:
            print(f"   User authenticated: {user_data.get('name', 'Unknown')}")
        
        # Test projects endpoint with auth
        success, projects_data = self.run_test("Get projects (real session)", "GET", "projects", 200)
        
        if success:
            print(f"   Found {len(projects_data)} projects")
        
        # Test creating a project
        test_project_data = {
            "name": "Test Project API",
            "description": "Test project created via API testing"
        }
        success, project_data = self.run_test(
            "Create project", 
            "POST", 
            "projects", 
            201, 
            data=test_project_data
        )
        
        if success:
            project_id = project_data.get('project_id')
            print(f"   Created project with ID: {project_id}")
            
            # Test getting the specific project
            if project_id:
                self.run_test("Get specific project", "GET", f"projects/{project_id}", 200)
        
        # Test AI endpoints with auth
        ai_app_data = {
            "prompt": "Create a simple todo app with dark theme"
        }
        self.run_test(
            "AI generate app (with auth)", 
            "POST", 
            "ai/generate-app", 
            200,
            data=ai_app_data
        )
        
        ai_image_data = {
            "prompt": "A beautiful sunset over mountains",
            "style": "modern"
        }
        self.run_test(
            "AI generate image (with auth)", 
            "POST", 
            "ai/generate-image", 
            200,
            data=ai_image_data
        )

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        print("\n📊 Detailed Results:")
        for result in self.test_results:
            status = "✅" if result["success"] else "❌"
            print(f"{status} {result['test']}")
            if not result["success"] and result["details"]:
                print(f"   {result['details']}")

def main():
    print("🚀 Starting AppNest API Testing...")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    tester = AppNestAPITester()
    
    # Create test session (mock for now)
    tester.create_test_session()
    
    # Run all tests
    tester.test_health_endpoints()
    tester.test_templates_api()
    tester.test_community_endpoint()
    tester.test_auth_endpoints_without_session()
    tester.test_ai_endpoints_without_session()
    tester.test_with_mock_session()
    tester.test_with_real_session()
    
    # Print summary
    tester.print_summary()
    
    # Return exit code based on results
    if tester.tests_passed == tester.tests_run:
        print("\n🎉 All tests passed!")
        return 0
    else:
        print(f"\n⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())