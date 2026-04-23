"""
Backend API Tests for NEW Features - Iteration 2
Tests: Profile Update, Notifications, Bookmark Check/Delete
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


# ============ PROFILE UPDATE TESTS ============

class TestProfileUpdate:
    """PUT /api/auth/profile - updates pregnancy_week and due_date"""
    
    def test_update_profile_pregnancy_week(self, authenticated_client):
        """PUT /api/auth/profile updates pregnancy_week and returns updated user"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 25}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "user_id" in data, "Response should contain user_id"
        assert data.get("pregnancy_week") == 25, f"Expected pregnancy_week=25, got {data.get('pregnancy_week')}"
        print(f"✓ Profile Update: pregnancy_week updated to 25")
    
    def test_update_profile_due_date(self, authenticated_client):
        """PUT /api/auth/profile updates due_date and returns updated user"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"due_date": "2026-10-15"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("due_date") == "2026-10-15", f"Expected due_date=2026-10-15, got {data.get('due_date')}"
        print(f"✓ Profile Update: due_date updated to 2026-10-15")
    
    def test_update_profile_both_fields(self, authenticated_client):
        """PUT /api/auth/profile updates both pregnancy_week and due_date"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 30, "due_date": "2026-08-01"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("pregnancy_week") == 30, f"Expected pregnancy_week=30, got {data.get('pregnancy_week')}"
        assert data.get("due_date") == "2026-08-01", f"Expected due_date=2026-08-01, got {data.get('due_date')}"
        print(f"✓ Profile Update: Both fields updated")
    
    def test_update_profile_creates_notification(self, authenticated_client):
        """PUT /api/auth/profile auto-creates a notification"""
        # Update profile
        authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 32}
        )
        
        # Check notifications
        response = authenticated_client.get(f"{BASE_URL}/api/notifications")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        notifications = response.json()
        assert isinstance(notifications, list), "Response should be a list"
        
        # Find the notification with title "Pregnancy info updated!"
        profile_notifications = [n for n in notifications if n.get("title") == "Pregnancy info updated!"]
        assert len(profile_notifications) > 0, "Should have at least one 'Pregnancy info updated!' notification"
        print(f"✓ Profile Update: Auto-created notification found")
    
    def test_update_profile_unauthorized(self, api_client):
        """PUT /api/auth/profile requires authentication"""
        session = requests.Session()
        session.headers.update({"Content-Type": "application/json"})
        response = session.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 10}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Profile Update: Requires authentication")


# ============ NOTIFICATIONS TESTS ============

class TestNotifications:
    """Notification endpoints tests"""
    
    def test_get_notifications(self, authenticated_client):
        """GET /api/notifications returns list of notifications"""
        response = authenticated_client.get(f"{BASE_URL}/api/notifications")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        notifications = response.json()
        assert isinstance(notifications, list), "Response should be a list"
        
        if len(notifications) > 0:
            notif = notifications[0]
            assert "notification_id" in notif, "Notification should have notification_id"
            assert "title" in notif, "Notification should have title"
            assert "message" in notif, "Notification should have message"
            assert "read" in notif, "Notification should have read status"
        print(f"✓ Get Notifications: Returned {len(notifications)} notifications")
    
    def test_get_unread_count(self, authenticated_client):
        """GET /api/notifications/unread-count returns {count: N}"""
        response = authenticated_client.get(f"{BASE_URL}/api/notifications/unread-count")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "count" in data, "Response should contain 'count'"
        assert isinstance(data["count"], int), "Count should be an integer"
        print(f"✓ Get Unread Count: {data['count']} unread notifications")
    
    def test_mark_single_notification_read(self, authenticated_client):
        """PUT /api/notifications/{notification_id}/read marks single notification as read"""
        # First, create a notification by updating profile
        authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 33}
        )
        
        # Get notifications to find one to mark as read
        notif_response = authenticated_client.get(f"{BASE_URL}/api/notifications")
        notifications = notif_response.json()
        
        if len(notifications) == 0:
            pytest.skip("No notifications to mark as read")
        
        notification_id = notifications[0]["notification_id"]
        
        # Mark as read
        response = authenticated_client.put(f"{BASE_URL}/api/notifications/{notification_id}/read")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("message") == "Marked as read", f"Expected 'Marked as read', got {data}"
        print(f"✓ Mark Single Read: Notification {notification_id[:8]}... marked as read")
    
    def test_mark_all_notifications_read(self, authenticated_client):
        """PUT /api/notifications/read-all marks all notifications as read"""
        # First, create some notifications by updating profile multiple times
        authenticated_client.put(f"{BASE_URL}/api/auth/profile", json={"pregnancy_week": 34})
        authenticated_client.put(f"{BASE_URL}/api/auth/profile", json={"pregnancy_week": 35})
        
        # Mark all as read
        response = authenticated_client.put(f"{BASE_URL}/api/notifications/read-all")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("message") == "All marked as read", f"Expected 'All marked as read', got {data}"
        
        # Verify unread count is 0
        count_response = authenticated_client.get(f"{BASE_URL}/api/notifications/unread-count")
        count_data = count_response.json()
        assert count_data["count"] == 0, f"Expected 0 unread, got {count_data['count']}"
        print("✓ Mark All Read: All notifications marked as read, unread count is 0")
    
    def test_notifications_unauthorized(self, api_client):
        """GET /api/notifications requires authentication"""
        session = requests.Session()
        response = session.get(f"{BASE_URL}/api/notifications")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Notifications: Requires authentication")
    
    def test_unread_count_unauthorized(self, api_client):
        """GET /api/notifications/unread-count requires authentication"""
        session = requests.Session()
        response = session.get(f"{BASE_URL}/api/notifications/unread-count")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Unread Count: Requires authentication")


# ============ BOOKMARK CHECK/DELETE TESTS ============

class TestBookmarkCheckDelete:
    """Bookmark check and delete endpoint tests"""
    
    def test_bookmark_check_not_bookmarked(self, authenticated_client):
        """GET /api/bookmarks/check returns {bookmarked: false} for non-bookmarked item"""
        # Use a unique content_id that's unlikely to be bookmarked
        response = authenticated_client.get(
            f"{BASE_URL}/api/bookmarks/check",
            params={"content_type": "course", "content_id": "course_nonexistent_999"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "bookmarked" in data, "Response should contain 'bookmarked'"
        assert data["bookmarked"] == False, f"Expected bookmarked=False, got {data['bookmarked']}"
        print("✓ Bookmark Check: Returns false for non-bookmarked item")
    
    def test_bookmark_create_then_check(self, authenticated_client):
        """POST /api/bookmarks then GET /api/bookmarks/check returns true"""
        content_type = "course"
        content_id = f"course_test_{int(time.time())}"
        
        # Create bookmark
        create_response = authenticated_client.post(
            f"{BASE_URL}/api/bookmarks",
            params={
                "content_type": content_type,
                "content_id": content_id,
                "title": "Test Course for Bookmark Check"
            }
        )
        assert create_response.status_code == 200, f"Expected 200, got {create_response.status_code}: {create_response.text}"
        create_data = create_response.json()
        assert create_data.get("bookmarked") == True, "Create should return bookmarked=True"
        
        # Check bookmark
        check_response = authenticated_client.get(
            f"{BASE_URL}/api/bookmarks/check",
            params={"content_type": content_type, "content_id": content_id}
        )
        assert check_response.status_code == 200, f"Expected 200, got {check_response.status_code}"
        check_data = check_response.json()
        assert check_data["bookmarked"] == True, f"Expected bookmarked=True, got {check_data['bookmarked']}"
        print("✓ Bookmark Create+Check: Created bookmark and verified with check")
    
    def test_bookmark_delete(self, authenticated_client):
        """DELETE /api/bookmarks removes bookmark and returns {bookmarked: false}"""
        content_type = "course"
        content_id = f"course_delete_test_{int(time.time())}"
        
        # First create a bookmark
        authenticated_client.post(
            f"{BASE_URL}/api/bookmarks",
            params={
                "content_type": content_type,
                "content_id": content_id,
                "title": "Test Course for Delete"
            }
        )
        
        # Delete bookmark
        delete_response = authenticated_client.delete(
            f"{BASE_URL}/api/bookmarks",
            params={"content_type": content_type, "content_id": content_id}
        )
        
        assert delete_response.status_code == 200, f"Expected 200, got {delete_response.status_code}: {delete_response.text}"
        delete_data = delete_response.json()
        assert delete_data.get("bookmarked") == False, f"Expected bookmarked=False, got {delete_data}"
        assert delete_data.get("deleted") == True, f"Expected deleted=True, got {delete_data}"
        print("✓ Bookmark Delete: Deleted bookmark successfully")
    
    def test_bookmark_delete_then_check(self, authenticated_client):
        """DELETE /api/bookmarks then GET /api/bookmarks/check returns false"""
        content_type = "course"
        content_id = f"course_full_flow_{int(time.time())}"
        
        # Create bookmark
        authenticated_client.post(
            f"{BASE_URL}/api/bookmarks",
            params={
                "content_type": content_type,
                "content_id": content_id,
                "title": "Test Course Full Flow"
            }
        )
        
        # Verify it's bookmarked
        check1 = authenticated_client.get(
            f"{BASE_URL}/api/bookmarks/check",
            params={"content_type": content_type, "content_id": content_id}
        )
        assert check1.json()["bookmarked"] == True, "Should be bookmarked after create"
        
        # Delete bookmark
        authenticated_client.delete(
            f"{BASE_URL}/api/bookmarks",
            params={"content_type": content_type, "content_id": content_id}
        )
        
        # Verify it's no longer bookmarked
        check2 = authenticated_client.get(
            f"{BASE_URL}/api/bookmarks/check",
            params={"content_type": content_type, "content_id": content_id}
        )
        assert check2.status_code == 200
        assert check2.json()["bookmarked"] == False, "Should not be bookmarked after delete"
        print("✓ Bookmark Full Flow: Create → Check(true) → Delete → Check(false)")
    
    def test_bookmark_delete_nonexistent(self, authenticated_client):
        """DELETE /api/bookmarks for non-existent bookmark returns deleted=false"""
        response = authenticated_client.delete(
            f"{BASE_URL}/api/bookmarks",
            params={"content_type": "course", "content_id": "nonexistent_course_xyz"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("bookmarked") == False
        assert data.get("deleted") == False, "Should return deleted=False for non-existent"
        print("✓ Bookmark Delete Non-existent: Returns deleted=False")
    
    def test_bookmark_check_unauthorized(self, api_client):
        """GET /api/bookmarks/check requires authentication"""
        session = requests.Session()
        response = session.get(
            f"{BASE_URL}/api/bookmarks/check",
            params={"content_type": "course", "content_id": "course_001"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Bookmark Check: Requires authentication")
    
    def test_bookmark_delete_unauthorized(self, api_client):
        """DELETE /api/bookmarks requires authentication"""
        session = requests.Session()
        response = session.delete(
            f"{BASE_URL}/api/bookmarks",
            params={"content_type": "course", "content_id": "course_001"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Bookmark Delete: Requires authentication")


# ============ INTEGRATION TESTS ============

class TestIntegration:
    """Integration tests for profile update + notifications flow"""
    
    def test_profile_update_increments_unread_count(self, authenticated_client):
        """Verify: After PUT /api/auth/profile, unread-count increments"""
        # Get initial unread count
        initial_response = authenticated_client.get(f"{BASE_URL}/api/notifications/unread-count")
        initial_count = initial_response.json()["count"]
        
        # Update profile (should create notification)
        authenticated_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"pregnancy_week": 36}
        )
        
        # Get new unread count
        new_response = authenticated_client.get(f"{BASE_URL}/api/notifications/unread-count")
        new_count = new_response.json()["count"]
        
        assert new_count >= initial_count + 1, f"Expected unread count to increase by at least 1, was {initial_count}, now {new_count}"
        print(f"✓ Integration: Profile update incremented unread count from {initial_count} to {new_count}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
