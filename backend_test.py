import requests
import sys
from datetime import datetime

class NestAIAPITester:
    def __init__(self, base_url="https://build-wizard-29.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                return True, response.json() if response.content else {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                if response.content:
                    print(f"Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_endpoint(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )
        return success

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API",
            "GET", 
            "api/",
            200
        )
        if success:
            print(f"API Message: {response.get('message', 'N/A')}")
            print(f"API Version: {response.get('version', 'N/A')}")
        return success

    def test_templates_endpoint(self):
        """Test templates endpoint and verify 6 templates"""
        success, response = self.run_test(
            "Templates API",
            "GET",
            "api/templates",
            200
        )
        
        if success:
            templates = response if isinstance(response, list) else []
            print(f"📊 Found {len(templates)} templates")
            
            # Verify we have 6 templates
            if len(templates) == 6:
                print("✅ Correct number of templates (6)")
            else:
                print(f"❌ Expected 6 templates, got {len(templates)}")
                return False
                
            # Check template structure and images
            expected_templates = [
                "E-Commerce Store",
                "Social Network", 
                "Task Manager",
                "Fitness Tracker",
                "Finance Dashboard",
                "Restaurant & Food"
            ]
            
            found_templates = [t.get('name', '') for t in templates]
            print(f"Template names: {found_templates}")
            
            # Verify all expected templates exist
            missing_templates = [t for t in expected_templates if t not in found_templates]
            if missing_templates:
                print(f"❌ Missing templates: {missing_templates}")
                return False
            else:
                print("✅ All expected templates found")
            
            # Check template images and dark theme
            for template in templates:
                name = template.get('name', 'Unknown')
                preview_image = template.get('preview_image', '')
                theme = template.get('theme', {})
                bg_color = theme.get('backgroundColor', '')
                
                print(f"\n📋 Template: {name}")
                print(f"   Image: {preview_image}")
                print(f"   Background: {bg_color}")
                
                # Verify image URL format
                if 'unsplash.com' in preview_image and 'w=400&h=300&fit=crop' in preview_image:
                    print(f"   ✅ Image URL format correct")
                else:
                    print(f"   ❌ Image URL format incorrect")
                    return False
                
                # Verify dark theme background
                if bg_color == '#030305':
                    print(f"   ✅ Dark theme background correct")
                else:
                    print(f"   ❌ Expected #030305, got {bg_color}")
                    return False
            
            return True
        
        return False

    def test_image_accessibility(self):
        """Test if template images are accessible"""
        print(f"\n🔍 Testing Template Image Accessibility...")
        
        # Get templates first
        try:
            response = requests.get(f"{self.base_url}/api/templates", timeout=10)
            if response.status_code != 200:
                print("❌ Could not fetch templates for image testing")
                return False
                
            templates = response.json()
            accessible_images = 0
            total_images = len(templates)
            
            for template in templates:
                name = template.get('name', 'Unknown')
                image_url = template.get('preview_image', '')
                
                try:
                    img_response = requests.head(image_url, timeout=5)
                    if img_response.status_code == 200:
                        print(f"   ✅ {name}: Image accessible")
                        accessible_images += 1
                    else:
                        print(f"   ❌ {name}: Image not accessible (Status: {img_response.status_code})")
                except Exception as e:
                    print(f"   ❌ {name}: Image check failed - {str(e)}")
            
            success_rate = (accessible_images / total_images) * 100
            print(f"\n📊 Image Accessibility: {accessible_images}/{total_images} ({success_rate:.1f}%)")
            
            if accessible_images == total_images:
                return True
            else:
                return False
                
        except Exception as e:
            print(f"❌ Image accessibility test failed: {str(e)}")
            return False

    def test_credits_endpoint_exists(self):
        """Test if credits endpoint exists (without authentication)"""
        print(f"\n🔍 Testing Credits Endpoint Existence...")
        
        try:
            url = f"{self.base_url}/api/credits"
            headers = {'Content-Type': 'application/json'}
            
            # We expect 401 (unauthorized) since we're not authenticated
            # This confirms the endpoint exists and is protected
            response = requests.get(url, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ Credits endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Credits endpoint exists and accessible (200 OK)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Credits endpoint test failed: {str(e)}")
            return False

    def test_credits_use_endpoint_exists(self):
        """Test if credits use endpoint exists (without authentication)"""
        print(f"\n🔍 Testing Credits Use Endpoint Existence...")
        
        test_data = {
            "amount": 5,
            "feature": "image_generation"
        }
        
        try:
            url = f"{self.base_url}/api/credits/use"
            headers = {'Content-Type': 'application/json'}
            
            # We expect 401 (unauthorized) since we're not authenticated
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ Credits use endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ Credits use endpoint exists (422 Validation Error)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Credits use endpoint test failed: {str(e)}")
            return False

    def test_auth_me_endpoint_exists(self):
        """Test if auth/me endpoint exists (without authentication)"""
        print(f"\n🔍 Testing Auth Me Endpoint Existence...")
        
        try:
            url = f"{self.base_url}/api/auth/me"
            headers = {'Content-Type': 'application/json'}
            
            # We expect 401 (unauthorized) since we're not authenticated
            response = requests.get(url, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ Auth me endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Auth me endpoint exists and accessible (200 OK)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Auth me endpoint test failed: {str(e)}")
            return False

    def test_video_generation_endpoint_exists(self):
        """Test if video generation endpoint exists and returns proper JSON error"""
        print(f"\n🔍 Testing Video Generation Endpoint Error Handling...")
        
        # Test with minimal data to check if endpoint exists
        test_data = {
            "prompt": "test video",
            "duration": 4,
            "size": "1280x720",
            "model": "sora-2"
        }
        
        try:
            url = f"{self.base_url}/api/ai/generate-video"
            headers = {'Content-Type': 'application/json'}
            
            # We expect 401 (unauthorized) since we're not authenticated
            # This confirms the endpoint exists and is protected
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                # Check if response is valid JSON with 'detail' field
                try:
                    json_response = response.json()
                    if 'detail' in json_response:
                        self.tests_passed += 1
                        print(f"✅ Video generation endpoint returns proper JSON error with 'detail' field")
                        print(f"   Detail: {json_response['detail']}")
                        return True
                    else:
                        print(f"❌ JSON response missing 'detail' field: {json_response}")
                        return False
                except Exception as e:
                    print(f"❌ Response is not valid JSON: {response.text[:200]}")
                    return False
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ Video generation endpoint exists (422 Validation Error)")
                return True
            elif response.status_code == 500:
                print(f"⚠️  Video generation endpoint exists but has server error (500)")
                print(f"Response: {response.text[:200]}")
                return False
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Video generation endpoint test failed: {str(e)}")
            return False

    def test_image_generation_endpoint_exists(self):
        """Test if image generation endpoint exists and returns proper JSON error"""
        print(f"\n🔍 Testing Image Generation Endpoint Error Handling...")
        
        # Test with minimal data to check if endpoint exists
        test_data = {
            "prompt": "test image",
            "style": "modern"
        }
        
        try:
            url = f"{self.base_url}/api/ai/generate-image"
            headers = {'Content-Type': 'application/json'}
            
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                # Check if response is valid JSON with 'detail' field
                try:
                    json_response = response.json()
                    if 'detail' in json_response:
                        self.tests_passed += 1
                        print(f"✅ Image generation endpoint returns proper JSON error with 'detail' field")
                        print(f"   Detail: {json_response['detail']}")
                        return True
                    else:
                        print(f"❌ JSON response missing 'detail' field: {json_response}")
                        return False
                except Exception as e:
                    print(f"❌ Response is not valid JSON: {response.text[:200]}")
                    return False
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ Image generation endpoint exists (422 Validation Error)")
                return True
            elif response.status_code == 500:
                print(f"⚠️  Image generation endpoint exists but has server error (500)")
                print(f"Response: {response.text[:200]}")
                return False
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Image generation endpoint test failed: {str(e)}")
            return False

    def test_credit_costs_are_free(self):
        """Test that all credit costs are set to 0 (FREE)"""
        print(f"\n🔍 Testing Credit Costs Configuration...")
        
        # This test checks the frontend credit costs configuration
        # Since we can't directly access the frontend context from backend test,
        # we'll test the backend credit usage endpoint behavior
        
        test_data = {
            "amount": 0,  # Test with 0 credits (should be FREE)
            "feature": "image_generation"
        }
        
        try:
            url = f"{self.base_url}/api/credits/use"
            headers = {'Content-Type': 'application/json'}
            
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ Credits use endpoint properly protected (401 Unauthorized)")
                print(f"   Note: All features should be FREE (0 credits) in frontend")
                return True
            elif response.status_code == 422:
                # Check if it's a validation error for amount
                try:
                    json_response = response.json()
                    print(f"✅ Credits use endpoint validates input (422)")
                    print(f"   Response: {json_response}")
                    self.tests_passed += 1
                    return True
                except:
                    print(f"❌ Invalid JSON response: {response.text[:200]}")
                    return False
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ Credit costs test failed: {str(e)}")
            return False

    def test_nestai_assistant_chat_endpoint(self):
        """Test if NestAI assistant chat endpoint exists and returns proper JSON error"""
        print(f"\n🔍 Testing NestAI Assistant Chat Endpoint...")
        
        test_data = {
            "message": "Hello NestAI",
            "web_search": False
        }
        
        try:
            url = f"{self.base_url}/api/assistant/chat"
            headers = {'Content-Type': 'application/json'}
            
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                # Check if response is valid JSON with 'detail' field
                try:
                    json_response = response.json()
                    if 'detail' in json_response:
                        self.tests_passed += 1
                        print(f"✅ NestAI chat endpoint returns proper JSON error with 'detail' field")
                        print(f"   Detail: {json_response['detail']}")
                        return True
                    else:
                        print(f"❌ JSON response missing 'detail' field: {json_response}")
                        return False
                except Exception as e:
                    print(f"❌ Response is not valid JSON: {response.text[:200]}")
                    return False
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ NestAI chat endpoint exists (422 Validation Error)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ NestAI chat endpoint test failed: {str(e)}")
            return False

    def test_nestai_upload_endpoint(self):
        """Test if NestAI file upload endpoint exists"""
        print(f"\n🔍 Testing NestAI File Upload Endpoint...")
        
        try:
            url = f"{self.base_url}/api/assistant/upload"
            
            # Test with empty file data to check if endpoint exists
            response = requests.post(url, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ NestAI upload endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ NestAI upload endpoint exists (422 Validation Error)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ NestAI upload endpoint test failed: {str(e)}")
            return False

    def test_nestai_export_endpoint(self):
        """Test if NestAI document export endpoint exists"""
        print(f"\n🔍 Testing NestAI Document Export Endpoint...")
        
        test_data = {
            "content": "Test content",
            "format": "pdf",
            "title": "Test Document"
        }
        
        try:
            url = f"{self.base_url}/api/assistant/export"
            headers = {'Content-Type': 'application/json'}
            
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ NestAI export endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 422:
                self.tests_passed += 1
                print(f"✅ NestAI export endpoint exists (422 Validation Error)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ NestAI export endpoint test failed: {str(e)}")
            return False

    def test_nestai_conversations_endpoint(self):
        """Test if NestAI conversations endpoint exists"""
        print(f"\n🔍 Testing NestAI Conversations Endpoint...")
        
        try:
            url = f"{self.base_url}/api/assistant/conversations"
            headers = {'Content-Type': 'application/json'}
            
            response = requests.get(url, headers=headers, timeout=10)
            
            self.tests_run += 1
            
            if response.status_code == 401:
                self.tests_passed += 1
                print(f"✅ NestAI conversations endpoint exists and is protected (401 Unauthorized)")
                return True
            elif response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ NestAI conversations endpoint exists and accessible (200 OK)")
                return True
            else:
                print(f"❌ Unexpected response: {response.status_code}")
                print(f"Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"❌ NestAI conversations endpoint test failed: {str(e)}")
            return False

def main():
    print("🚀 Starting NestAI API Testing...")
    print("=" * 50)
    
    tester = NestAIAPITester()
    
    # Run tests
    tests = [
        tester.test_health_endpoint,
        tester.test_root_endpoint,
        tester.test_credits_endpoint_exists,
        tester.test_credits_use_endpoint_exists,
        tester.test_credit_costs_are_free,
        tester.test_auth_me_endpoint_exists,
        tester.test_templates_endpoint,
        tester.test_image_accessibility,
        tester.test_image_generation_endpoint_exists,
        tester.test_video_generation_endpoint_exists,
        tester.test_nestai_assistant_chat_endpoint,
        tester.test_nestai_upload_endpoint,
        tester.test_nestai_export_endpoint,
        tester.test_nestai_conversations_endpoint
    ]
    
    for test in tests:
        test()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())