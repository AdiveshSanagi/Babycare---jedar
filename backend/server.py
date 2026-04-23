from fastapi import FastAPI, APIRouter, HTTPException, Request, Header, Response, Cookie, Depends
from fastapi.responses import StreamingResponse, FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from contextlib import asynccontextmanager
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import asyncio
# from emergentintegrations.llm.chat import LlmChat, UserMessage
# from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
import io
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

STORAGE_BACKEND = os.environ.get("STORAGE_BACKEND", "mongo").lower()
JSON_DB_DIR = ROOT_DIR / "jsondb"

class JsonResult:
    def __init__(self, modified_count: int = 0, deleted_count: int = 0):
        self.modified_count = modified_count
        self.deleted_count = deleted_count

class JsonCursor:
    def __init__(self, records: List[Dict[str, Any]]):
        self.records = records

    def sort(self, field: str, direction: int):
        reverse = direction == -1
        self.records.sort(key=lambda r: r.get(field), reverse=reverse)
        return self

    async def to_list(self, limit: int):
        return self.records[:limit]

class JsonCollection:
    def __init__(self, collection_name: str):
        self.collection_name = collection_name
        JSON_DB_DIR.mkdir(parents=True, exist_ok=True)
        self.path = JSON_DB_DIR / f"{collection_name}.json"

    def _load(self) -> List[Dict[str, Any]]:
        if not self.path.exists():
            return []
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, list) else []
        except Exception:
            return []

    def _save(self, rows: List[Dict[str, Any]]) -> None:
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=True, indent=2)

    def _match(self, row: Dict[str, Any], query: Dict[str, Any]) -> bool:
        for key, value in query.items():
            if row.get(key) != value:
                return False
        return True

    def _project(self, row: Dict[str, Any], projection: Optional[Dict[str, int]]) -> Dict[str, Any]:
        if not projection:
            return dict(row)
        excluded = {k for k, v in projection.items() if v == 0}
        if not excluded:
            return dict(row)
        return {k: v for k, v in row.items() if k not in excluded}

    async def find_one(self, query: Dict[str, Any], projection: Optional[Dict[str, int]] = None):
        rows = self._load()
        for row in rows:
            if self._match(row, query):
                return self._project(row, projection)
        return None

    def find(self, query: Dict[str, Any], projection: Optional[Dict[str, int]] = None):
        rows = self._load()
        filtered = [self._project(r, projection) for r in rows if self._match(r, query)]
        return JsonCursor(filtered)

    async def insert_one(self, doc: Dict[str, Any]):
        rows = self._load()
        rows.append(doc)
        self._save(rows)
        return JsonResult(modified_count=1)

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]):
        rows = self._load()
        modified = 0
        for i, row in enumerate(rows):
            if self._match(row, query):
                if "$set" in update:
                    row.update(update["$set"])
                if "$inc" in update:
                    for key, value in update["$inc"].items():
                        row[key] = row.get(key, 0) + value
                rows[i] = row
                modified = 1
                break
        if modified:
            self._save(rows)
        return JsonResult(modified_count=modified)

    async def update_many(self, query: Dict[str, Any], update: Dict[str, Any]):
        rows = self._load()
        modified = 0
        for i, row in enumerate(rows):
            if self._match(row, query):
                if "$set" in update:
                    row.update(update["$set"])
                if "$inc" in update:
                    for key, value in update["$inc"].items():
                        row[key] = row.get(key, 0) + value
                rows[i] = row
                modified += 1
        if modified:
            self._save(rows)
        return JsonResult(modified_count=modified)

    async def delete_one(self, query: Dict[str, Any]):
        rows = self._load()
        new_rows = []
        deleted = 0
        for row in rows:
            if deleted == 0 and self._match(row, query):
                deleted = 1
                continue
            new_rows.append(row)
        if deleted:
            self._save(new_rows)
        return JsonResult(deleted_count=deleted)

    async def count_documents(self, query: Dict[str, Any]):
        rows = self._load()
        return sum(1 for row in rows if self._match(row, query))

class JsonDatabase:
    def __getattr__(self, collection_name: str):
        return JsonCollection(collection_name)

    async def command(self, command_name: str):
        if command_name == "ping":
            return {"ok": 1}
        raise ValueError("Unsupported command")

client = None
if STORAGE_BACKEND == "mongo":
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(
        mongo_url,
        serverSelectionTimeoutMS=3000,
        connectTimeoutMS=3000,
        socketTimeoutMS=5000
    )
    db = client[os.environ['DB_NAME']]
else:
    db = JsonDatabase()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    yield
    # Shutdown
    if client is not None:
        client.close()

app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')
ADMIN_EMAIL = "admin@babycare.com"
ADMIN_PASSWORD = "Admin@123"
ADMIN_NAME = "Platform Admin"

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: Optional[str] = None
    name: str
    google_id: Optional[str] = None
    pregnancy_week: Optional[int] = 0
    due_date: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminCoursePayload(BaseModel):
    title: str
    description: str
    content: str
    is_free: bool = True
    price: float = 0.0
    duration: str
    category: str
    image_url: Optional[str] = None

class Course(BaseModel):
    model_config = ConfigDict(extra="ignore")
    course_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    content: str
    is_free: bool = True
    price: float = 0.0
    duration: str
    category: str
    image_url: Optional[str] = None
    rating: float = 0.0
    reviews_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Enrollment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    enrollment_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    course_id: str
    completed: bool = False
    progress: int = 0
    enrolled_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    review_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    course_id: str
    user_name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CommunityPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    post_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    title: str
    content: str
    category: str
    likes: int = 0
    replies_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CommunityReply(BaseModel):
    model_config = ConfigDict(extra="ignore")
    reply_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    user_name: str
    content: str
    parent_reply_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    notification_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Newsletter(BaseModel):
    model_config = ConfigDict(extra="ignore")
    subscription_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    subscribed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    user_id: str
    course_id: str
    amount: float
    currency: str = "usd"
    payment_status: str = "pending"
    status: str = "initiated"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Bookmark(BaseModel):
    model_config = ConfigDict(extra="ignore")
    bookmark_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    content_type: str
    content_id: str
    title: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserProfileUpdate(BaseModel):
    pregnancy_week: Optional[int] = None
    due_date: Optional[str] = None

class ChatRequest(BaseModel):
    message: str

class ChatFeedback(BaseModel):
    message: str
    response: str
    feedback: str  # "up" or "down"

# ============ HELPER FUNCTIONS ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, email: str, role: str = "user") -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def decode_jwt_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(
    access_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None)
) -> dict:
    # Try cookie first (preferred, secure)
    token = access_token
    # Fallback to Authorization header for backward compat / API clients
    if not token and authorization and authorization.startswith('Bearer '):
        token = authorization.replace('Bearer ', '')
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        return decode_jwt_token(token)
    except HTTPException:
        # If cookie token is invalid, try Authorization header as fallback
        if authorization and authorization.startswith('Bearer '):
            token = authorization.replace('Bearer ', '')
            return decode_jwt_token(token)
        raise

async def get_current_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# Helper to set auth cookies
def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60,  # 7 days
        path="/"
    )

def clear_auth_cookie(response: Response):
    response.delete_cookie(
        key="access_token",
        path="/",
        
        )

async def ensure_database_available() -> None:
    try:
        await asyncio.wait_for(db.command("ping"), timeout=3)
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable. Please make sure MongoDB is running and try again."
        )

# ============ AUTH ENDPOINTS ============

@api_router.post("/auth/register")
async def register(user_data: UserCreate, response: Response):
    await ensure_database_available()
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        name=user_data.name
    )
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    token = create_jwt_token(user.user_id, user.email, "user")
    set_auth_cookie(response, token)
    return {"token": token, "user": {"user_id": user.user_id, "email": user.email, "name": user.name, "role": "user"}}

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    await ensure_database_available()
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user['user_id'], user['email'], user.get("role", "user"))
    set_auth_cookie(response, token)
    return {"token": token, "user": {"user_id": user['user_id'], "email": user['email'], "name": user['name'], "role": user.get("role", "user")}}

@api_router.post("/auth/admin/login")
async def admin_login(credentials: UserLogin, response: Response):
    if credentials.email != ADMIN_EMAIL or credentials.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    admin_user = {
        "user_id": "admin_001",
        "email": ADMIN_EMAIL,
        "name": ADMIN_NAME,
        "role": "admin"
    }
    token = create_jwt_token(admin_user["user_id"], admin_user["email"], "admin")
    set_auth_cookie(response, token)
    return {"token": token, "user": admin_user}

@api_router.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookie(response)
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") == "admin":
        return {
            "user_id": "admin_001",
            "email": ADMIN_EMAIL,
            "name": ADMIN_NAME,
            "role": "admin"
        }
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if "role" not in user:
        user["role"] = "user"
    return user

@api_router.put("/auth/profile")
async def update_profile(profile: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {}
    if profile.pregnancy_week is not None:
        update_data['pregnancy_week'] = profile.pregnancy_week
    if profile.due_date is not None:
        update_data['due_date'] = profile.due_date
    
    if update_data:
        await db.users.update_one({"user_id": current_user['user_id']}, {"$set": update_data})
        
        # Create welcome notification if first-time setup
        notif = Notification(
            user_id=current_user['user_id'],
            title="Pregnancy info updated!",
            message=f"Your pregnancy is now at week {profile.pregnancy_week}. Check out personalized tips!"
        )
        doc = notif.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.notifications.insert_one(doc)
    
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0, "password_hash": 0})
    return user

# ============ COURSES ENDPOINTS ============

@api_router.get("/courses")
async def get_courses():
    courses = await db.courses.find({}, {"_id": 0}).to_list(100)
    return courses

@api_router.get("/courses/{course_id}")
async def get_course(course_id: str):
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@api_router.post("/courses/{course_id}/enroll")
async def enroll_course(course_id: str, current_user: dict = Depends(get_current_user)):
    
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    existing = await db.enrollments.find_one({
        "user_id": current_user['user_id'],
        "course_id": course_id
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already enrolled")
    
    enrollment = Enrollment(user_id=current_user['user_id'], course_id=course_id)
    doc = enrollment.model_dump()
    doc['enrolled_at'] = doc['enrolled_at'].isoformat()
    await db.enrollments.insert_one(doc)
    
    # Create enrollment notification
    notif = Notification(
        user_id=current_user['user_id'],
        title="Course Enrolled!",
        message=f"You're now enrolled in \"{course['title']}\". Start learning at your own pace!"
    )
    notif_doc = notif.model_dump()
    notif_doc['created_at'] = notif_doc['created_at'].isoformat()
    await db.notifications.insert_one(notif_doc)
    
    return {"message": "Enrolled successfully", "enrollment": enrollment.model_dump()}

@api_router.get("/courses/{course_id}/enrollment")
async def get_enrollment(course_id: str, current_user: dict = Depends(get_current_user)):
    enrollment = await db.enrollments.find_one({
        "user_id": current_user['user_id'],
        "course_id": course_id
    }, {"_id": 0})
    return enrollment

@api_router.put("/courses/{course_id}/complete")
async def complete_course(course_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.enrollments.update_one(
        {"user_id": current_user['user_id'], "course_id": course_id},
        {"$set": {"completed": True, "progress": 100, "completed_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    # Create completion notification
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if course:
        notif = Notification(
            user_id=current_user['user_id'],
            title="🎉 Course Completed!",
            message=f"Congratulations! You've completed \"{course['title']}\". Your certificate is ready to download."
        )
        notif_doc = notif.model_dump()
        notif_doc['created_at'] = notif_doc['created_at'].isoformat()
        await db.notifications.insert_one(notif_doc)
    
    return {"message": "Course completed"}

@api_router.get("/courses/{course_id}/reviews")
async def get_reviews(course_id: str):
    reviews = await db.reviews.find({"course_id": course_id}, {"_id": 0}).to_list(100)
    return reviews

@api_router.post("/courses/{course_id}/reviews")
async def create_review(course_id: str, rating: int, comment: str, current_user: dict = Depends(get_current_user)):
    
    enrollment = await db.enrollments.find_one({
        "user_id": current_user['user_id'],
        "course_id": course_id,
        "completed": True
    }, {"_id": 0})
    if not enrollment:
        raise HTTPException(status_code=400, detail="Must complete course before reviewing")
    
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    review = Review(
        user_id=current_user['user_id'],
        course_id=course_id,
        user_name=user['name'],
        rating=rating,
        comment=comment
    )
    doc = review.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.reviews.insert_one(doc)
    
    all_reviews = await db.reviews.find({"course_id": course_id}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r['rating'] for r in all_reviews) / len(all_reviews)
    await db.courses.update_one(
        {"course_id": course_id},
        {"$set": {"rating": round(avg_rating, 1), "reviews_count": len(all_reviews)}}
    )
    
    return review.model_dump()

# ============ COMMUNITY ENDPOINTS ============

@api_router.get("/community/posts")
async def get_posts(category: Optional[str] = None):
    filter_query = {"category": category} if category else {}
    posts = await db.community_posts.find(filter_query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return posts

@api_router.post("/community/posts")
async def create_post(title: str, content: str, category: str, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    post = CommunityPost(
        user_id=current_user['user_id'],
        user_name=user['name'],
        title=title,
        content=content,
        category=category
    )
    doc = post.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.community_posts.insert_one(doc)
    return post.model_dump()

@api_router.get("/community/posts/{post_id}/replies")
async def get_replies(post_id: str):
    replies = await db.community_replies.find({"post_id": post_id}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return replies

@api_router.post("/community/posts/{post_id}/replies")
async def create_reply(post_id: str, content: str, parent_reply_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    reply = CommunityReply(
        post_id=post_id,
        user_id=current_user['user_id'],
        user_name=user['name'],
        content=content,
        parent_reply_id=parent_reply_id
    )
    doc = reply.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.community_replies.insert_one(doc)
    
    await db.community_posts.update_one(
        {"post_id": post_id},
        {"$inc": {"replies_count": 1}}
    )
    
    return reply.model_dump()

# ============ AI CHATBOT ENDPOINT ============

# @api_router.post("/chat")
# async def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    
#     async def generate():
#         try:
#             chat = LlmChat(
#                 api_key=EMERGENT_LLM_KEY,
#                 session_id=f"pregnancy_chat_{current_user['user_id']}",
#                 system_message="You are a compassionate pregnancy and healthcare AI assistant. Provide helpful, accurate, and supportive information about pregnancy, baby care, maternal health, nutrition, and parenting. Always prioritize safety and recommend consulting healthcare professionals for medical concerns."
#             )
#             chat.with_model("openai", "gpt-4o")
            
#             user_message = UserMessage(text=request.message)
#             response = await chat.send_message(user_message)
            
#             yield response
#         except Exception as e:
#             yield f"I apologize, but I'm having trouble responding right now. Please try again. Error: {str(e)}"
    
#     return StreamingResponse(generate(), media_type="text/plain")

# @api_router.post("/chat/feedback")
# async def submit_chat_feedback(feedback: ChatFeedback, current_user: dict = Depends(get_current_user)):
    
#     doc = {
#         "feedback_id": str(uuid.uuid4()),
#         "user_id": current_user['user_id'],
#         "message": feedback.message,
#         "response": feedback.response,
#         "feedback": feedback.feedback,
#         "created_at": datetime.now(timezone.utc).isoformat()
#     }
#     await db.chat_feedback.insert_one(doc)
#     return {"status": "success", "message": "Thank you for your feedback!"}

# ============ PAYMENT ENDPOINTS ============

# @api_router.post("/payments/create-checkout")
# async def create_checkout(course_id: str, origin_url: str, current_user: dict = Depends(get_current_user)):
    
#     course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
#     if not course:
#         raise HTTPException(status_code=404, detail="Course not found")
    
#     if course['is_free']:
#         raise HTTPException(status_code=400, detail="This is a free course")
    
#     host_url = origin_url
#     webhook_url = f"{host_url}/api/webhook/stripe"
#     stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
#     success_url = f"{origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
#     cancel_url = f"{origin_url}/courses/{course_id}"
    
#     checkout_request = CheckoutSessionRequest(
#         amount=course['price'],
#         currency="usd",
#         success_url=success_url,
#         cancel_url=cancel_url,
#         metadata={
#             "user_id": current_user['user_id'],
#             "course_id": course_id,
#             "course_title": course['title']
#         }
#     )
    
#     session = await stripe_checkout.create_checkout_session(checkout_request)
    
#     transaction = PaymentTransaction(
#         session_id=session.session_id,
#         user_id=current_user['user_id'],
#         course_id=course_id,
#         amount=course['price'],
#         currency="usd",
#         payment_status="pending",
#         status="initiated"
#     )
#     doc = transaction.model_dump()
#     doc['created_at'] = doc['created_at'].isoformat()
#     await db.payment_transactions.insert_one(doc)
    
#     return {"url": session.url, "session_id": session.session_id}

# @api_router.get("/payments/status/{session_id}")
# async def get_payment_status(session_id: str, current_user: dict = Depends(get_current_user)):
    
#     host_url = "https://placeholder.com"
#     webhook_url = f"{host_url}/api/webhook/stripe"
#     stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
#     payment_status = "pending"
#     status_dict = {"session_id": session_id, "payment_status": "pending", "status": "initiated"}
    
#     try:
#         status = await stripe_checkout.get_checkout_status(session_id)
#         payment_status = status.payment_status
#         status_dict = status.model_dump()
#     except Exception as e:
#         # Fallback: return status from our database if Stripe API has issues
#         transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
#         if transaction:
#             return {
#                 "session_id": session_id,
#                 "payment_status": transaction.get("payment_status", "pending"),
#                 "status": transaction.get("status", "initiated"),
#                 "error": str(e)
#             }
#         raise HTTPException(status_code=500, detail=f"Error retrieving payment status: {str(e)}")
    
#     transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
#     if transaction and payment_status == "paid" and transaction['payment_status'] != "paid":
#         await db.payment_transactions.update_one(
#             {"session_id": session_id},
#             {"$set": {"payment_status": "paid", "status": "completed"}}
#         )
        
#         existing_enrollment = await db.enrollments.find_one({
#             "user_id": transaction['user_id'],
#             "course_id": transaction['course_id']
#         }, {"_id": 0})
        
#         if not existing_enrollment:
#             enrollment = Enrollment(
#                 user_id=transaction['user_id'],
#                 course_id=transaction['course_id']
#             )
#             doc = enrollment.model_dump()
#             doc['enrolled_at'] = doc['enrolled_at'].isoformat()
#             await db.enrollments.insert_one(doc)
        
#         # Create payment confirmation notification
#         course = await db.courses.find_one({"course_id": transaction['course_id']}, {"_id": 0})
#         if course:
#             notif = Notification(
#                 user_id=transaction['user_id'],
#                 title="✅ Payment Successful!",
#                 message=f"Thank you! Your payment of ${transaction['amount']:.2f} for \"{course['title']}\" was successful. You're now enrolled!"
#             )
#             notif_doc = notif.model_dump()
#             notif_doc['created_at'] = notif_doc['created_at'].isoformat()
#             await db.notifications.insert_one(notif_doc)
    
#     return status_dict

# @api_router.post("/webhook/stripe")
# async def stripe_webhook(request: Request):
#     body = await request.body()
#     signature = request.headers.get("Stripe-Signature")
    
#     host_url = "https://placeholder.com"
#     webhook_url = f"{host_url}/api/webhook/stripe"
#     stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
#     try:
#         webhook_response = await stripe_checkout.handle_webhook(body, signature)
#         return {"status": "success"}
#     except Exception as e:
#         raise HTTPException(status_code=400, detail=str(e))

# ============ NOTIFICATIONS ENDPOINTS ============

@api_router.get("/notifications")
async def get_notifications(current_user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find({"user_id": current_user['user_id']}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return notifications

@api_router.get("/notifications/unread-count")
async def get_unread_count(current_user: dict = Depends(get_current_user)):
    count = await db.notifications.count_documents({"user_id": current_user['user_id'], "read": False})
    return {"count": count}

@api_router.put("/notifications/read-all")
async def mark_all_read(current_user: dict = Depends(get_current_user)):
    await db.notifications.update_many(
        {"user_id": current_user['user_id'], "read": False},
        {"$set": {"read": True}}
    )
    return {"message": "All marked as read"}

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"notification_id": notification_id, "user_id": current_user['user_id']},
        {"$set": {"read": True}}
    )
    return {"message": "Marked as read"}

# ============ NEWSLETTER ENDPOINT ============

@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(email: EmailStr):
    existing = await db.newsletters.find_one({"email": email}, {"_id": 0})
    if existing:
        return {"message": "Already subscribed"}
    
    newsletter = Newsletter(email=email)
    doc = newsletter.model_dump()
    doc['subscribed_at'] = doc['subscribed_at'].isoformat()
    await db.newsletters.insert_one(doc)
    return {"message": "Subscribed successfully"}

# ============ BOOKMARKS ENDPOINTS ============

@api_router.get("/bookmarks")
async def get_bookmarks(current_user: dict = Depends(get_current_user)):
    bookmarks = await db.bookmarks.find({"user_id": current_user['user_id']}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return bookmarks

@api_router.post("/bookmarks")
async def create_bookmark(content_type: str, content_id: str, title: str, current_user: dict = Depends(get_current_user)):
    
    existing = await db.bookmarks.find_one({
        "user_id": current_user['user_id'],
        "content_type": content_type,
        "content_id": content_id
    }, {"_id": 0})
    if existing:
        return {"message": "Already bookmarked", "bookmarked": True}
    
    bookmark = Bookmark(
        user_id=current_user['user_id'],
        content_type=content_type,
        content_id=content_id,
        title=title
    )
    doc = bookmark.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.bookmarks.insert_one(doc)
    return {"bookmarked": True, "bookmark": bookmark.model_dump()}

@api_router.delete("/bookmarks")
async def delete_bookmark(content_type: str, content_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.bookmarks.delete_one({
        "user_id": current_user['user_id'],
        "content_type": content_type,
        "content_id": content_id
    })
    return {"bookmarked": False, "deleted": result.deleted_count > 0}

@api_router.get("/bookmarks/check")
async def check_bookmark(content_type: str, content_id: str, current_user: dict = Depends(get_current_user)):
    existing = await db.bookmarks.find_one({
        "user_id": current_user['user_id'],
        "content_type": content_type,
        "content_id": content_id
    }, {"_id": 0})
    return {"bookmarked": existing is not None}

# ============ CERTIFICATE GENERATION ============

@api_router.get("/certificates/{course_id}")
async def generate_certificate(course_id: str, current_user: dict = Depends(get_current_user)):
    
    enrollment = await db.enrollments.find_one({
        "user_id": current_user['user_id'],
        "course_id": course_id,
        "completed": True
    }, {"_id": 0})
    if not enrollment:
        raise HTTPException(status_code=400, detail="Course not completed")
    
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    c.setFillColorRGB(0.18, 0.53, 0.87)
    c.rect(0, height - 100, width, 100, fill=True, stroke=False)
    
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 32)
    c.drawCentredString(width / 2, height - 65, "Certificate of Completion")
    
    c.setFillColorRGB(0, 0, 0)
    c.setFont("Helvetica", 16)
    c.drawCentredString(width / 2, height - 180, "This is to certify that")
    
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width / 2, height - 230, user['name'])
    
    c.setFont("Helvetica", 16)
    c.drawCentredString(width / 2, height - 280, "has successfully completed the course")
    
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(width / 2, height - 330, course['title'])
    
    c.setFont("Helvetica", 14)
    completion_date = enrollment.get('completed_at', datetime.now(timezone.utc).isoformat())
    if isinstance(completion_date, str):
        completion_date = datetime.fromisoformat(completion_date)
    c.drawCentredString(width / 2, height - 400, f"Completed on: {completion_date.strftime('%B %d, %Y')}")
    
    c.setFillColorRGB(0.35, 0.84, 0.55)
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(width / 2, 100, "Empowered Pregnancy")
    
    c.save()
    buffer.seek(0)
    
    return StreamingResponse(buffer, media_type="application/pdf", headers={
        "Content-Disposition": f"attachment; filename=certificate_{course['title'].replace(' ', '_')}.pdf"
    })

# ============ DASHBOARD STATS ============

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    
    enrollments = await db.enrollments.find({"user_id": current_user['user_id']}, {"_id": 0}).to_list(100)
    completed_courses = [e for e in enrollments if e.get('completed', False)]
    
    user = await db.users.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    return {
        "total_enrollments": len(enrollments),
        "completed_courses": len(completed_courses),
        "pregnancy_week": user.get('pregnancy_week', 0),
        "due_date": user.get('due_date')
    }

@api_router.get("/admin/dashboard/stats")
async def get_admin_dashboard_stats(current_admin: dict = Depends(get_current_admin)):
    users_count = await db.users.count_documents({})
    courses_count = await db.courses.count_documents({})
    enrollments_count = await db.enrollments.count_documents({})
    posts_count = await db.community_posts.count_documents({})
    notifications_count = await db.notifications.count_documents({})
    recent_users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(5)

    return {
        "admin_name": current_admin.get("name", ADMIN_NAME),
        "total_users": users_count,
        "total_courses": courses_count,
        "total_enrollments": enrollments_count,
        "total_posts": posts_count,
        "total_notifications": notifications_count,
        "recent_users": recent_users
    }

@api_router.get("/admin/users")
async def get_admin_users(current_admin: dict = Depends(get_current_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(1000)
    return users

@api_router.get("/admin/courses")
async def get_admin_courses(current_admin: dict = Depends(get_current_admin)):
    courses = await db.courses.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return courses

@api_router.post("/admin/courses")
async def create_admin_course(payload: AdminCoursePayload, current_admin: dict = Depends(get_current_admin)):
    course = Course(
        title=payload.title,
        description=payload.description,
        content=payload.content,
        is_free=payload.is_free,
        price=payload.price,
        duration=payload.duration,
        category=payload.category,
        image_url=payload.image_url
    )
    doc = course.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.courses.insert_one(doc)
    return doc

@api_router.put("/admin/courses/{course_id}")
async def update_admin_course(course_id: str, payload: AdminCoursePayload, current_admin: dict = Depends(get_current_admin)):
    result = await db.courses.update_one(
        {"course_id": course_id},
        {"$set": {
            "title": payload.title,
            "description": payload.description,
            "content": payload.content,
            "is_free": payload.is_free,
            "price": payload.price,
            "duration": payload.duration,
            "category": payload.category,
            "image_url": payload.image_url
        }}
    )
    if result.modified_count == 0:
        existing = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
        if not existing:
            raise HTTPException(status_code=404, detail="Course not found")
    updated = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/courses/{course_id}")
async def delete_admin_course(course_id: str, current_admin: dict = Depends(get_current_admin)):
    result = await db.courses.delete_one({"course_id": course_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    return {"deleted": True}

@api_router.get("/admin/posts")
async def get_admin_posts(current_admin: dict = Depends(get_current_admin)):
    posts = await db.community_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return posts

@api_router.delete("/admin/posts/{post_id}")
async def delete_admin_post(post_id: str, current_admin: dict = Depends(get_current_admin)):
    result = await db.community_posts.delete_one({"post_id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"deleted": True}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
