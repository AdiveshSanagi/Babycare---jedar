"""
Backend API Tests for Empowered Pregnancy Application
Tests: Auth, Courses, Community, Chat, Payments, Newsletter, Bookmarks, Dashboard, Certificates
"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# ============ FIXTURES ============

@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

@pytest.fixture(scope="module")
def test_user_data():
    """Test user credentials"""
    return {
        "email": "testmom@example.com",
        "password": "TestPass123",
        "name": "Test Mother"
    }

@pytest.fixture(scope="module")
def auth_token(api_client, test_user_data):
    """Register or login test user and get token"""
    # Try to register first
    register_response = api_client.post(f"{BASE_URL}/api/auth/register", json=test_user_data)
    
    if register_response.status_code == 200:
        return register_response.json().get("token")
    elif register_response.status_code == 400:
        # User exists, try login
        login_response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        })
        if login_response.status_code == 200:
            return login_response.json().get("token")
    
    pytest.skip("Could not authenticate test user")

@pytest.fixture(scope="module")
def authenticated_client(api_client, auth_token):
    """Session with auth header"""
    api_client.headers.update({"Authorization": f"Bearer {auth_token}"})
    return api_client


# ============ AUTH TESTS ============

class TestAuth:
    """Authentication endpoint tests"""
    
    def test_register_new_user(self, api_client):
        """POST /api/auth/register creates user and returns JWT token"""
        unique_email = f"test_user_{int(time.time())}@example.com"
        response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "TestPass123",
            "name": "Test User"
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data, "Response should contain token"
        assert "user" in data, "Response should contain user"
        assert data["user"]["email"] == unique_email
        assert "user_id" in data["user"]
        print(f"✓ Register: Created user {unique_email}")
    
    def test_register_duplicate_email(self, api_client, test_user_data):
        """POST /api/auth/register rejects duplicate email"""
        # First ensure user exists
        api_client.post(f"{BASE_URL}/api/auth/register", json=test_user_data)
        
        # Try to register again
        response = api_client.post(f"{BASE_URL}/api/auth/register", json=test_user_data)
        assert response.status_code == 400, f"Expected 400 for duplicate, got {response.status_code}"
        print("✓ Register: Rejects duplicate email")
    
    def test_login_success(self, api_client, test_user_data):
        """POST /api/auth/login authenticates and returns JWT token"""
        # Ensure user exists
        api_client.post(f"{BASE_URL}/api/auth/register", json=test_user_data)
        
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data, "Response should contain token"
        assert "user" in data, "Response should contain user"
        assert data["user"]["email"] == test_user_data["email"]
        print(f"✓ Login: Authenticated {test_user_data['email']}")
    
    def test_login_invalid_credentials(self, api_client):
        """POST /api/auth/login rejects invalid credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "wrong@example.com",
            "password": "wrongpass"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Login: Rejects invalid credentials")
    
    def test_get_me_authorized(self, authenticated_client):
        """GET /api/auth/me returns user info when authorized"""
        response = authenticated_client.get(f"{BASE_URL}/api/auth/me")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "user_id" in data, "Response should contain user_id"
        assert "email" in data, "Response should contain email"
        assert "name" in data, "Response should contain name"
        assert "password_hash" not in data, "Response should not contain password_hash"
        print(f"✓ Get Me: Returned user info for {data['email']}")
    
    def test_get_me_unauthorized(self, api_client):
        """GET /api/auth/me rejects unauthorized request"""
        # Create new session without auth
        session = requests.Session()
        response = session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Get Me: Rejects unauthorized request")


# ============ COURSES TESTS ============

class TestCourses:
    """Course endpoint tests"""
    
    def test_get_all_courses(self, api_client):
        """GET /api/courses returns 10 seeded courses (5 free + 5 paid)"""
        response = api_client.get(f"{BASE_URL}/api/courses")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        courses = response.json()
        assert isinstance(courses, list), "Response should be a list"
        assert len(courses) == 10, f"Expected 10 courses, got {len(courses)}"
        
        free_courses = [c for c in courses if c.get("is_free")]
        paid_courses = [c for c in courses if not c.get("is_free")]
        assert len(free_courses) == 5, f"Expected 5 free courses, got {len(free_courses)}"
        assert len(paid_courses) == 5, f"Expected 5 paid courses, got {len(paid_courses)}"
        print(f"✓ Get Courses: Returned {len(courses)} courses (5 free, 5 paid)")
    
    def test_get_single_course(self, api_client):
        """GET /api/courses/{course_id} returns single course"""
        response = api_client.get(f"{BASE_URL}/api/courses/course_001")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        course = response.json()
        assert course["course_id"] == "course_001"
        assert course["title"] == "Pregnancy Basics: Your First Trimester"
        assert course["is_free"] == True
        print(f"✓ Get Course: Returned course_001 - {course['title']}")
    
    def test_get_nonexistent_course(self, api_client):
        """GET /api/courses/{course_id} returns 404 for nonexistent course"""
        response = api_client.get(f"{BASE_URL}/api/courses/nonexistent_course")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Get Course: Returns 404 for nonexistent course")
    
    def test_enroll_free_course(self, authenticated_client):
        """POST /api/courses/{course_id}/enroll enrolls user in free course"""
        # Use course_002 to avoid conflicts with other tests
        response = authenticated_client.post(f"{BASE_URL}/api/courses/course_002/enroll")
        
        # Accept 200 (success) or 400 (already enrolled)
        assert response.status_code in [200, 400], f"Expected 200 or 400, got {response.status_code}: {response.text}"
        
        if response.status_code == 200:
            data = response.json()
            assert "enrollment" in data or "message" in data
            print("✓ Enroll: Successfully enrolled in course_002")
        else:
            print("✓ Enroll: Already enrolled in course_002")
    
    def test_get_enrollment(self, authenticated_client):
        """GET /api/courses/{course_id}/enrollment returns enrollment"""
        # First enroll
        authenticated_client.post(f"{BASE_URL}/api/courses/course_003/enroll")
        
        response = authenticated_client.get(f"{BASE_URL}/api/courses/course_003/enrollment")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        # Response can be null if not enrolled or enrollment object
        print("✓ Get Enrollment: Returned enrollment status")
    
    def test_complete_course(self, authenticated_client):
        """PUT /api/courses/{course_id}/complete marks course completed"""
        # First enroll in course_004
        authenticated_client.post(f"{BASE_URL}/api/courses/course_004/enroll")
        
        response = authenticated_client.put(f"{BASE_URL}/api/courses/course_004/complete")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("message") == "Course completed"
        print("✓ Complete Course: Marked course_004 as completed")
    
    def test_get_reviews(self, api_client):
        """GET /api/courses/{course_id}/reviews returns reviews list"""
        response = api_client.get(f"{BASE_URL}/api/courses/course_001/reviews")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        reviews = response.json()
        assert isinstance(reviews, list), "Response should be a list"
        print(f"✓ Get Reviews: Returned {len(reviews)} reviews for course_001")
    
    def test_create_review_requires_completion(self, authenticated_client):
        """POST /api/courses/{course_id}/reviews requires course completion"""
        # Try to review course_005 without completing it
        response = authenticated_client.post(
            f"{BASE_URL}/api/courses/course_005/reviews",
            params={"rating": 5, "comment": "Great course!"}
        )
        
        # Should fail because course not completed
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Create Review: Requires course completion")
    
    def test_create_review_after_completion(self, authenticated_client):
        """POST /api/courses/{course_id}/reviews creates review after completion"""
        # Enroll and complete course_001
        authenticated_client.post(f"{BASE_URL}/api/courses/course_001/enroll")
        authenticated_client.put(f"{BASE_URL}/api/courses/course_001/complete")
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/courses/course_001/reviews",
            params={"rating": 5, "comment": "Excellent pregnancy basics course!"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        review = response.json()
        assert review["rating"] == 5
        assert review["comment"] == "Excellent pregnancy basics course!"
        print("✓ Create Review: Created review for course_001")


# ============ COMMUNITY TESTS ============

class TestCommunity:
    """Community forum endpoint tests"""
    
    def test_create_post(self, authenticated_client):
        """POST /api/community/posts creates post with auth"""
        response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts",
            params={
                "title": "TEST_First Trimester Tips",
                "content": "What are your best tips for the first trimester?",
                "category": "General"
            }
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        post = response.json()
        assert post["title"] == "TEST_First Trimester Tips"
        assert "post_id" in post
        print(f"✓ Create Post: Created post {post['post_id']}")
        return post["post_id"]
    
    def test_get_posts(self, api_client):
        """GET /api/community/posts returns posts"""
        response = api_client.get(f"{BASE_URL}/api/community/posts")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        posts = response.json()
        assert isinstance(posts, list), "Response should be a list"
        print(f"✓ Get Posts: Returned {len(posts)} posts")
    
    def test_create_reply(self, authenticated_client):
        """POST /api/community/posts/{post_id}/replies creates reply"""
        # First create a post
        post_response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts",
            params={
                "title": "TEST_Reply Test Post",
                "content": "Testing replies",
                "category": "General"
            }
        )
        post_id = post_response.json()["post_id"]
        
        # Create a reply
        response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts/{post_id}/replies",
            params={"content": "This is a test reply!"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        reply = response.json()
        assert reply["content"] == "This is a test reply!"
        assert reply["post_id"] == post_id
        print(f"✓ Create Reply: Created reply for post {post_id}")
        return post_id, reply["reply_id"]
    
    def test_create_nested_reply(self, authenticated_client):
        """POST /api/community/posts/{post_id}/replies creates nested reply with parent_reply_id"""
        # Create a post
        post_response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts",
            params={
                "title": "TEST_Nested Reply Test",
                "content": "Testing nested replies",
                "category": "General"
            }
        )
        post_id = post_response.json()["post_id"]
        
        # Create first reply
        reply1_response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts/{post_id}/replies",
            params={"content": "First level reply"}
        )
        parent_reply_id = reply1_response.json()["reply_id"]
        
        # Create nested reply
        response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts/{post_id}/replies",
            params={"content": "Nested reply", "parent_reply_id": parent_reply_id}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        nested_reply = response.json()
        assert nested_reply["parent_reply_id"] == parent_reply_id
        print(f"✓ Create Nested Reply: Created nested reply with parent {parent_reply_id}")
    
    def test_get_replies(self, authenticated_client):
        """GET /api/community/posts/{post_id}/replies returns all replies"""
        # Create a post with replies
        post_response = authenticated_client.post(
            f"{BASE_URL}/api/community/posts",
            params={
                "title": "TEST_Get Replies Test",
                "content": "Testing get replies",
                "category": "General"
            }
        )
        post_id = post_response.json()["post_id"]
        
        # Add a reply
        authenticated_client.post(
            f"{BASE_URL}/api/community/posts/{post_id}/replies",
            params={"content": "Test reply for get"}
        )
        
        # Get replies
        response = authenticated_client.get(f"{BASE_URL}/api/community/posts/{post_id}/replies")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        replies = response.json()
        assert isinstance(replies, list), "Response should be a list"
        assert len(replies) >= 1, "Should have at least 1 reply"
        print(f"✓ Get Replies: Returned {len(replies)} replies for post {post_id}")


# ============ AI CHAT TESTS ============

class TestChat:
    """AI Chatbot endpoint tests"""
    
    def test_chat_endpoint(self, authenticated_client):
        """POST /api/chat sends message and returns AI response (GPT-4o)"""
        response = authenticated_client.post(
            f"{BASE_URL}/api/chat",
            json={"message": "What foods should I avoid during pregnancy?"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        # Response is streaming text
        content = response.text
        assert len(content) > 0, "Response should not be empty"
        print(f"✓ Chat: Received AI response ({len(content)} chars)")
    
    def test_chat_unauthorized(self, api_client):
        """POST /api/chat requires authentication"""
        session = requests.Session()
        response = session.post(
            f"{BASE_URL}/api/chat",
            json={"message": "Hello"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Chat: Requires authentication")


# ============ PAYMENT TESTS ============

class TestPayments:
    """Payment endpoint tests"""
    
    def test_create_checkout_paid_course(self, authenticated_client):
        """POST /api/payments/create-checkout creates Stripe session for paid course"""
        response = authenticated_client.post(
            f"{BASE_URL}/api/payments/create-checkout",
            params={
                "course_id": "course_006",
                "origin_url": "https://baby-growth-hub-1.preview.emergentagent.com"
            }
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "url" in data, "Response should contain checkout URL"
        assert "session_id" in data, "Response should contain session_id"
        print(f"✓ Create Checkout: Created session {data['session_id'][:20]}...")
        return data["session_id"]
    
    def test_create_checkout_free_course_fails(self, authenticated_client):
        """POST /api/payments/create-checkout fails for free course"""
        response = authenticated_client.post(
            f"{BASE_URL}/api/payments/create-checkout",
            params={
                "course_id": "course_001",
                "origin_url": "https://baby-growth-hub-1.preview.emergentagent.com"
            }
        )
        
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Create Checkout: Rejects free course")
    
    def test_get_payment_status(self, authenticated_client):
        """GET /api/payments/status/{session_id} returns payment status"""
        # First create a checkout session
        checkout_response = authenticated_client.post(
            f"{BASE_URL}/api/payments/create-checkout",
            params={
                "course_id": "course_007",
                "origin_url": "https://baby-growth-hub-1.preview.emergentagent.com"
            }
        )
        
        if checkout_response.status_code != 200:
            pytest.skip("Could not create checkout session")
        
        session_id = checkout_response.json()["session_id"]
        
        response = authenticated_client.get(f"{BASE_URL}/api/payments/status/{session_id}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        # Response should contain payment_status (either from Stripe or fallback from DB)
        assert "payment_status" in data or "status" in data, "Response should contain payment_status or status"
        print(f"✓ Get Payment Status: Status is {data.get('payment_status', data.get('status'))}")


# ============ NEWSLETTER TESTS ============

class TestNewsletter:
    """Newsletter endpoint tests"""
    
    def test_subscribe_newsletter(self, api_client):
        """POST /api/newsletter/subscribe stores email"""
        unique_email = f"newsletter_{int(time.time())}@example.com"
        response = api_client.post(
            f"{BASE_URL}/api/newsletter/subscribe",
            params={"email": unique_email}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "message" in data
        print(f"✓ Newsletter Subscribe: Subscribed {unique_email}")
    
    def test_subscribe_duplicate_email(self, api_client):
        """POST /api/newsletter/subscribe handles duplicate gracefully"""
        email = "duplicate_test@example.com"
        
        # Subscribe first time
        api_client.post(f"{BASE_URL}/api/newsletter/subscribe", params={"email": email})
        
        # Subscribe again
        response = api_client.post(f"{BASE_URL}/api/newsletter/subscribe", params={"email": email})
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("message") == "Already subscribed"
        print("✓ Newsletter Subscribe: Handles duplicate gracefully")


# ============ BOOKMARKS TESTS ============

class TestBookmarks:
    """Bookmark endpoint tests"""
    
    def test_create_bookmark(self, authenticated_client):
        """POST /api/bookmarks creates bookmark"""
        response = authenticated_client.post(
            f"{BASE_URL}/api/bookmarks",
            params={
                "content_type": "course",
                "content_id": "course_001",
                "title": "Pregnancy Basics: Your First Trimester"
            }
        )
        
        # Accept 200 (created) or already bookmarked
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        print("✓ Create Bookmark: Created or already exists")
    
    def test_get_bookmarks(self, authenticated_client):
        """GET /api/bookmarks returns user bookmarks"""
        # First create a bookmark
        authenticated_client.post(
            f"{BASE_URL}/api/bookmarks",
            params={
                "content_type": "course",
                "content_id": "course_002",
                "title": "Healthy Eating During Pregnancy"
            }
        )
        
        response = authenticated_client.get(f"{BASE_URL}/api/bookmarks")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        bookmarks = response.json()
        assert isinstance(bookmarks, list), "Response should be a list"
        print(f"✓ Get Bookmarks: Returned {len(bookmarks)} bookmarks")


# ============ DASHBOARD TESTS ============

class TestDashboard:
    """Dashboard endpoint tests"""
    
    def test_get_dashboard_stats(self, authenticated_client):
        """GET /api/dashboard/stats returns user stats"""
        response = authenticated_client.get(f"{BASE_URL}/api/dashboard/stats")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "total_enrollments" in data, "Response should contain total_enrollments"
        assert "completed_courses" in data, "Response should contain completed_courses"
        assert "pregnancy_week" in data, "Response should contain pregnancy_week"
        print(f"✓ Dashboard Stats: {data['total_enrollments']} enrollments, {data['completed_courses']} completed")


# ============ CERTIFICATE TESTS ============

class TestCertificates:
    """Certificate endpoint tests"""
    
    def test_certificate_requires_completion(self, authenticated_client):
        """GET /api/certificates/{course_id} requires completed enrollment"""
        # Try to get certificate for course_005 (not completed)
        response = authenticated_client.get(f"{BASE_URL}/api/certificates/course_005")
        
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Certificate: Requires course completion")
    
    def test_generate_certificate(self, authenticated_client):
        """GET /api/certificates/{course_id} generates PDF after completion"""
        # Enroll and complete course_004 (if not already)
        authenticated_client.post(f"{BASE_URL}/api/courses/course_004/enroll")
        authenticated_client.put(f"{BASE_URL}/api/courses/course_004/complete")
        
        response = authenticated_client.get(f"{BASE_URL}/api/certificates/course_004")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        assert response.headers.get("content-type") == "application/pdf", "Response should be PDF"
        assert len(response.content) > 0, "PDF should not be empty"
        print(f"✓ Generate Certificate: Generated PDF ({len(response.content)} bytes)")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
