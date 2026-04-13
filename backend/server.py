from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Any
import shutil
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'kazi-market-secret-2024')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRE_DAYS = 30

UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

app = FastAPI(title="Kazi Market API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ─── HELPERS ──────────────────────────────────────────────────────────────────

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "userId": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Non authentifié")
    return verify_token(credentials.credentials)

async def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    try:
        return verify_token(credentials.credentials)
    except:
        return None

def clean_doc(doc):
    """Remove MongoDB _id and convert ObjectId to string"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [clean_doc(d) for d in doc]
    if isinstance(doc, dict):
        cleaned = {}
        for k, v in doc.items():
            if k == '_id':
                continue
            cleaned[k] = clean_doc(v)
        return cleaned
    return doc

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(12)).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

# ─── PYDANTIC MODELS ──────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    location: Optional[str] = None
    role: str = "BUYER"
    physicalAddress: Optional[str] = None
    deliveryMethod: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    avatar: Optional[str] = None

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str

class CreateListingRequest(BaseModel):
    title: str
    description: str
    price: float
    currency: str = "USD"
    categoryId: str
    location: str
    images: List[str] = []
    videoUrl: Optional[str] = None
    deliveryFee: Optional[float] = None
    deliveryCityFee: Optional[float] = None
    deliveryOutsideFee: Optional[float] = None
    deliveryType: str = "physique"
    quantity: int = 1
    condition: str = "NEW"
    extras: Optional[dict] = None

class UpdateListingRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    currency: Optional[str] = None
    location: Optional[str] = None
    images: Optional[List[str]] = None
    status: Optional[str] = None
    deliveryFee: Optional[float] = None
    quantity: Optional[int] = None
    condition: Optional[str] = None

class CreateConversationRequest(BaseModel):
    otherUserId: Optional[str] = None
    recipientId: Optional[str] = None
    listingId: Optional[str] = None

class SendMessageRequest(BaseModel):
    content: str

class CreateCategoryRequest(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None

class CreateReportRequest(BaseModel):
    title: str
    description: str
    reportType: str
    listingId: Optional[str] = None
    reportedUserId: Optional[str] = None

# ─── AUTH ROUTES ──────────────────────────────────────────────────────────────

@api_router.post("/auth/register")
async def register(data: RegisterRequest):
    if await db.users.find_one({"email": data.email}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    user = {
        "id": user_id,
        "name": data.name,
        "email": data.email.lower(),
        "passwordHash": hash_password(data.password),
        "phone": data.phone,
        "location": data.location,
        "role": data.role,
        "isVerified": data.role == "BUYER",
        "avatarUrl": None,
        "physicalAddress": data.physicalAddress,
        "deliveryMethod": data.deliveryMethod,
        "createdAt": now,
        "updatedAt": now,
    }
    await db.users.insert_one(user)

    token = create_token(user_id, data.email, data.role)
    user_resp = {k: v for k, v in user.items() if k not in ("_id", "passwordHash")}
    return {"user": user_resp, "token": token}


@api_router.post("/auth/login")
async def login(data: LoginRequest):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user:
        raise HTTPException(status_code=401, detail="Identifiants invalides")
    if not user.get("passwordHash") or not verify_password(data.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Identifiants invalides")

    token = create_token(user["id"], user["email"], user["role"])
    user_resp = {k: v for k, v in user.items() if k not in ("_id", "passwordHash")}
    return {"user": user_resp, "token": token}


@api_router.get("/auth/me")
async def get_me(current_user=Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["userId"]}, {"_id": 0, "passwordHash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return {"user": user}


@api_router.patch("/auth/profile")
async def update_profile(data: UpdateProfileRequest, current_user=Depends(get_current_user)):
    update_data = {"updatedAt": datetime.now(timezone.utc).isoformat()}
    if data.name:
        update_data["name"] = data.name
    if data.phone is not None:
        update_data["phone"] = data.phone
    if data.location is not None:
        update_data["location"] = data.location
    if data.avatar is not None:
        update_data["avatarUrl"] = data.avatar

    await db.users.update_one({"id": current_user["userId"]}, {"$set": update_data})
    user = await db.users.find_one({"id": current_user["userId"]}, {"_id": 0, "passwordHash": 0})
    return {"success": True, "user": user}


@api_router.post("/auth/change-password")
async def change_password(data: ChangePasswordRequest, current_user=Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["userId"]})
    if not user or not verify_password(data.currentPassword, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Mot de passe actuel incorrect")
    new_hash = hash_password(data.newPassword)
    await db.users.update_one({"id": current_user["userId"]}, {"$set": {"passwordHash": new_hash}})
    return {"message": "Mot de passe changé avec succès"}


# ─── CATEGORIES ROUTES ────────────────────────────────────────────────────────

@api_router.get("/categories")
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).sort("name", 1).to_list(100)
    return {"categories": categories}


@api_router.post("/categories")
async def create_category(data: CreateCategoryRequest, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    cat_id = str(uuid.uuid4())
    category = {
        "id": cat_id,
        "name": data.name,
        "slug": data.slug,
        "description": data.description,
        "icon": data.icon,
        "color": data.color,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    await db.categories.insert_one(category)
    cat_resp = {k: v for k, v in category.items() if k != "_id"}
    return {"category": cat_resp}


# ─── LISTINGS ROUTES ──────────────────────────────────────────────────────────

@api_router.post("/listings")
async def create_listing(data: CreateListingRequest, current_user=Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["userId"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    if user["role"] not in ["SELLER", "BOTH", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Seuls les vendeurs peuvent publier une annonce")

    category = await db.categories.find_one({"id": data.categoryId}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")

    listing_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    listing = {
        "id": listing_id,
        "title": data.title.strip(),
        "description": data.description.strip(),
        "price": data.price,
        "currency": data.currency,
        "categoryId": data.categoryId,
        "location": data.location.strip(),
        "images": data.images,
        "videoUrl": data.videoUrl,
        "status": "ACTIVE",
        "deliveryFee": data.deliveryFee,
        "deliveryCityFee": data.deliveryCityFee,
        "deliveryOutsideFee": data.deliveryOutsideFee,
        "deliveryType": data.deliveryType,
        "quantity": data.quantity,
        "condition": data.condition,
        "extras": data.extras,
        "featured": False,
        "requiresCommission": category["name"] in ["Parcelles", "Immobilier - Location"],
        "sellerId": current_user["userId"],
        "createdAt": now,
        "updatedAt": now,
    }
    await db.listings.insert_one(listing)
    listing_resp = {k: v for k, v in listing.items() if k != "_id"}
    listing_resp["category"] = category
    listing_resp["seller"] = {k: v for k, v in user.items() if k in ["id", "name", "avatarUrl", "isVerified", "location", "phone", "createdAt"]}
    return {"success": True, "message": "Annonce créée avec succès", "listing": listing_resp}


@api_router.get("/listings")
async def get_listings(
    q: Optional[str] = None,
    category: Optional[str] = None,
    minPrice: Optional[float] = None,
    maxPrice: Optional[float] = None,
    location: Optional[str] = None,
    sellerId: Optional[str] = None,
    status: str = "ACTIVE",
    limit: int = 100,
):
    query: dict = {"status": status}
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]
    if category:
        query["categoryId"] = category
    if sellerId:
        query["sellerId"] = sellerId
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    if minPrice is not None or maxPrice is not None:
        price_filter: dict = {}
        if minPrice is not None:
            price_filter["$gte"] = minPrice
        if maxPrice is not None:
            price_filter["$lte"] = maxPrice
        query["price"] = price_filter

    listings = await db.listings.find(query, {"_id": 0}).sort("createdAt", -1).limit(limit).to_list(limit)

    # Enrich with category and seller
    result = []
    for listing in listings:
        cat = await db.categories.find_one({"id": listing.get("categoryId")}, {"_id": 0})
        seller = await db.users.find_one({"id": listing.get("sellerId")}, {"_id": 0, "passwordHash": 0})
        listing["category"] = cat
        listing["seller"] = {k: v for k, v in (seller or {}).items() if k in ["id", "name", "avatarUrl", "isVerified", "location", "phone", "createdAt"]}
        result.append(listing)

    return {"listings": result}


@api_router.get("/listings/user/my-listings")
async def get_my_listings(current_user=Depends(get_current_user)):
    listings = await db.listings.find({"sellerId": current_user["userId"]}, {"_id": 0}).sort("createdAt", -1).to_list(100)
    result = []
    for listing in listings:
        cat = await db.categories.find_one({"id": listing.get("categoryId")}, {"_id": 0})
        listing["category"] = cat
        result.append(listing)
    return {"listings": result}


@api_router.get("/listings/user/{user_id}")
async def get_user_listings(user_id: str):
    listings = await db.listings.find({"sellerId": user_id, "status": "ACTIVE"}, {"_id": 0}).sort("createdAt", -1).to_list(100)
    result = []
    for listing in listings:
        cat = await db.categories.find_one({"id": listing.get("categoryId")}, {"_id": 0})
        listing["category"] = cat
        result.append(listing)
    return {"listings": result}


@api_router.get("/listings/{listing_id}")
async def get_listing(listing_id: str):
    listing = await db.listings.find_one({"id": listing_id}, {"_id": 0})
    if not listing:
        raise HTTPException(status_code=404, detail="Annonce non trouvée")
    cat = await db.categories.find_one({"id": listing.get("categoryId")}, {"_id": 0})
    seller = await db.users.find_one({"id": listing.get("sellerId")}, {"_id": 0, "passwordHash": 0})
    listing["category"] = cat
    listing["seller"] = seller or {}
    return {"listing": listing}


@api_router.patch("/listings/{listing_id}")
async def update_listing(listing_id: str, data: UpdateListingRequest, current_user=Depends(get_current_user)):
    listing = await db.listings.find_one({"id": listing_id}, {"_id": 0})
    if not listing:
        raise HTTPException(status_code=404, detail="Annonce non trouvée")
    if listing["sellerId"] != current_user["userId"] and current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès refusé")

    update_data = {"updatedAt": datetime.now(timezone.utc).isoformat()}
    for field in ["title", "description", "price", "currency", "location", "images", "status", "deliveryFee", "quantity", "condition"]:
        val = getattr(data, field, None)
        if val is not None:
            update_data[field] = val

    await db.listings.update_one({"id": listing_id}, {"$set": update_data})
    updated = await db.listings.find_one({"id": listing_id}, {"_id": 0})
    return {"listing": updated}


@api_router.delete("/listings/{listing_id}")
async def delete_listing(listing_id: str, current_user=Depends(get_current_user)):
    listing = await db.listings.find_one({"id": listing_id}, {"_id": 0})
    if not listing:
        raise HTTPException(status_code=404, detail="Annonce non trouvée")
    if listing["sellerId"] != current_user["userId"] and current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès refusé")
    await db.listings.delete_one({"id": listing_id})
    return {"success": True}


# ─── MESSAGES ROUTES ──────────────────────────────────────────────────────────

@api_router.get("/messages/conversations")
async def get_conversations(current_user=Depends(get_current_user)):
    conversations = await db.conversations.find(
        {"participants": current_user["userId"]}, {"_id": 0}
    ).sort("updatedAt", -1).to_list(50)

    result = []
    for conv in conversations:
        # Enrich participants
        participants = []
        for uid in conv.get("participants", []):
            u = await db.users.find_one({"id": uid}, {"_id": 0, "passwordHash": 0})
            if u:
                participants.append({k: v for k, v in u.items() if k in ["id", "name", "avatarUrl", "email"]})
        conv["participants"] = participants

        # Last message
        last_msg = await db.messages.find_one(
            {"conversationId": conv["id"]}, {"_id": 0}, sort=[("createdAt", -1)]
        )
        conv["lastMessage"] = last_msg["content"] if last_msg else None

        # Listing info
        if conv.get("listingId"):
            lst = await db.listings.find_one({"id": conv["listingId"]}, {"_id": 0, "title": 1, "images": 1, "id": 1})
            conv["listing"] = lst
        result.append(conv)

    return {"conversations": result}


@api_router.post("/messages/conversations")
async def create_conversation(data: CreateConversationRequest, current_user=Depends(get_current_user)):
    other_user_id = data.otherUserId or data.recipientId
    if not other_user_id:
        raise HTTPException(status_code=400, detail="otherUserId requis")

    other_user = await db.users.find_one({"id": other_user_id}, {"_id": 0})
    if not other_user:
        raise HTTPException(status_code=404, detail="Utilisateur destinataire non trouvé")

    # Find existing conversation
    existing = await db.conversations.find_one({
        "participants": {"$all": [current_user["userId"], other_user_id]},
        "listingId": data.listingId
    }, {"_id": 0})

    if existing:
        return {"conversation": existing}

    conv_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    conversation = {
        "id": conv_id,
        "participants": [current_user["userId"], other_user_id],
        "listingId": data.listingId,
        "lastMessage": None,
        "createdAt": now,
        "updatedAt": now,
    }
    await db.conversations.insert_one(conversation)
    conv_resp = {k: v for k, v in conversation.items() if k != "_id"}
    return {"conversation": conv_resp}


@api_router.get("/messages/conversations/{conv_id}/messages")
async def get_messages(conv_id: str, current_user=Depends(get_current_user)):
    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    if not conv or current_user["userId"] not in conv.get("participants", []):
        raise HTTPException(status_code=403, detail="Accès refusé")

    messages = await db.messages.find({"conversationId": conv_id}, {"_id": 0}).sort("createdAt", 1).to_list(500)
    result = []
    for msg in messages:
        sender = await db.users.find_one({"id": msg["senderId"]}, {"_id": 0, "passwordHash": 0})
        msg["sender"] = {k: v for k, v in (sender or {}).items() if k in ["id", "name", "avatarUrl"]}
        result.append(msg)
    return {"messages": result}


@api_router.post("/messages/conversations/{conv_id}/messages")
async def send_message(conv_id: str, data: SendMessageRequest, current_user=Depends(get_current_user)):
    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    if not conv or current_user["userId"] not in conv.get("participants", []):
        raise HTTPException(status_code=403, detail="Accès refusé")

    msg_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    message = {
        "id": msg_id,
        "content": data.content.strip(),
        "senderId": current_user["userId"],
        "conversationId": conv_id,
        "read": False,
        "createdAt": now,
    }
    await db.messages.insert_one(message)
    await db.conversations.update_one(
        {"id": conv_id},
        {"$set": {"lastMessage": data.content.strip(), "updatedAt": now}}
    )
    sender = await db.users.find_one({"id": current_user["userId"]}, {"_id": 0, "passwordHash": 0})
    msg_resp = {k: v for k, v in message.items() if k != "_id"}
    msg_resp["sender"] = {k: v for k, v in (sender or {}).items() if k in ["id", "name", "avatarUrl"]}
    return {"message": msg_resp}


@api_router.patch("/messages/conversations/{conv_id}/read")
async def mark_read(conv_id: str, current_user=Depends(get_current_user)):
    await db.messages.update_many(
        {"conversationId": conv_id, "senderId": {"$ne": current_user["userId"]}, "read": False},
        {"$set": {"read": True}}
    )
    return {"success": True}


@api_router.delete("/messages/{message_id}")
async def delete_message(message_id: str, for_everyone: bool = False, current_user=Depends(get_current_user)):
    msg = await db.messages.find_one({"id": message_id}, {"_id": 0})
    if not msg:
        raise HTTPException(status_code=404, detail="Message non trouvé")
    if msg["senderId"] != current_user["userId"] and current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès refusé")
    if for_everyone:
        await db.messages.update_one({"id": message_id}, {"$set": {"content": "🚫 Message supprimé", "deleted": True, "deletedAt": datetime.now(timezone.utc).isoformat()}})
    else:
        await db.messages.update_one({"id": message_id}, {"$set": {"deletedFor": current_user["userId"]}})
    return {"success": True}


@api_router.get("/messages/unread-count")
async def get_unread_count(current_user=Depends(get_current_user)):
    convs = await db.conversations.find({"participants": current_user["userId"]}, {"_id": 0, "id": 1}).to_list(100)
    conv_ids = [c["id"] for c in convs]
    count = await db.messages.count_documents({"conversationId": {"$in": conv_ids}, "senderId": {"$ne": current_user["userId"]}, "read": False})
    return {"count": count}


@api_router.post("/users/last-seen")
async def update_last_seen(current_user=Depends(get_current_user)):
    await db.users.update_one({"id": current_user["userId"]}, {"$set": {"lastSeen": datetime.now(timezone.utc).isoformat()}})
    return {"success": True}


# ─── USERS ROUTES ─────────────────────────────────────────────────────────────

@api_router.get("/users/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return {"user": user}


@api_router.get("/users")
async def get_all_users(current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    users = await db.users.find({}, {"_id": 0, "passwordHash": 0}).to_list(500)
    return {"users": users}


@api_router.patch("/users/{user_id}/verify")
async def verify_user(user_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.update_one({"id": user_id}, {"$set": {"isVerified": True}})
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    return {"user": user}


@api_router.patch("/users/{user_id}/role")
async def update_user_role(user_id: str, role: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    return {"user": user}


@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.delete_one({"id": user_id})
    return {"success": True}


@api_router.patch("/users/{user_id}/ban")
async def ban_user(user_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.update_one({"id": user_id}, {"$set": {"isBanned": True, "updatedAt": datetime.now(timezone.utc).isoformat()}})
    await db.listings.update_many({"sellerId": user_id}, {"$set": {"status": "INACTIVE"}})
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    return {"user": user}


@api_router.patch("/users/{user_id}/unban")
async def unban_user(user_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.update_one({"id": user_id}, {"$set": {"isBanned": False, "updatedAt": datetime.now(timezone.utc).isoformat()}})
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    return {"user": user}


@api_router.patch("/users/{user_id}/certify")
async def certify_user(user_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.users.update_one({"id": user_id}, {"$set": {"isCertified": True, "isVerified": True, "updatedAt": datetime.now(timezone.utc).isoformat()}})
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "passwordHash": 0})
    return {"user": user}


# ─── UPLOADS ROUTES ───────────────────────────────────────────────────────────

@api_router.post("/uploads/image")
async def upload_image(image: UploadFile = File(...), current_user=Depends(get_current_user)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Le fichier doit être une image")

    ext = image.filename.split(".")[-1] if image.filename and "." in image.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    file_path = UPLOAD_DIR / filename

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    backend_url = os.environ.get('REACT_APP_BACKEND_URL', '')
    url = f"{backend_url}/uploads/{filename}"
    return {"url": url, "filename": filename}


# ─── REPORTS ROUTES ───────────────────────────────────────────────────────────

@api_router.post("/reports")
async def create_report(data: CreateReportRequest, current_user=Depends(get_current_user)):
    report_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    report = {
        "id": report_id,
        "title": data.title,
        "description": data.description,
        "reportType": data.reportType,
        "status": "PENDING",
        "reporterId": current_user["userId"],
        "listingId": data.listingId,
        "reportedUserId": data.reportedUserId,
        "createdAt": now,
        "updatedAt": now,
    }
    await db.reports.insert_one(report)
    report_resp = {k: v for k, v in report.items() if k != "_id"}
    return {"report": report_resp}


@api_router.get("/reports")
async def get_reports(current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    reports = await db.reports.find({}, {"_id": 0}).sort("createdAt", -1).to_list(100)
    return {"reports": reports}


# ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

@api_router.get("/admin/stats")
async def get_admin_stats(current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")

    total_users = await db.users.count_documents({})
    total_listings = await db.listings.count_documents({})
    active_listings = await db.listings.count_documents({"status": "ACTIVE"})
    total_conversations = await db.conversations.count_documents({})
    pending_reports = await db.reports.count_documents({"status": "PENDING"})

    return {
        "totalUsers": total_users,
        "totalListings": total_listings,
        "activeListings": active_listings,
        "totalConversations": total_conversations,
        "pendingReports": pending_reports,
    }


@api_router.get("/admin/listings")
async def get_admin_listings(current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    listings = await db.listings.find({}, {"_id": 0}).sort("createdAt", -1).to_list(200)
    return {"listings": listings}


@api_router.patch("/admin/listings/{listing_id}/status")
async def admin_update_listing_status(listing_id: str, status: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.listings.update_one({"id": listing_id}, {"$set": {"status": status, "updatedAt": datetime.now(timezone.utc).isoformat()}})
    return {"success": True}


@api_router.patch("/admin/listings/{listing_id}/feature")
async def feature_listing(listing_id: str, featured: bool = True, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.listings.update_one({"id": listing_id}, {"$set": {"featured": featured}})
    return {"success": True}


@api_router.patch("/admin/reports/{report_id}/resolve")
async def resolve_report(report_id: str, current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    await db.reports.update_one({"id": report_id}, {"$set": {"status": "RESOLVED", "updatedAt": datetime.now(timezone.utc).isoformat()}})
    return {"success": True}


# ─── SEED CATEGORIES ──────────────────────────────────────────────────────────

@api_router.post("/admin/seed-categories")
async def seed_categories(current_user=Depends(get_current_user)):
    if current_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")

    default_categories = [
        {"id": str(uuid.uuid4()), "name": "Électronique", "slug": "electronique", "icon": "smartphone", "color": "#3B82F6"},
        {"id": str(uuid.uuid4()), "name": "Vêtements", "slug": "vetements", "icon": "shirt", "color": "#8B5CF6"},
        {"id": str(uuid.uuid4()), "name": "Alimentation", "slug": "alimentation", "icon": "shopping-basket", "color": "#10B981"},
        {"id": str(uuid.uuid4()), "name": "Mobilier", "slug": "mobilier", "icon": "sofa", "color": "#F59E0B"},
        {"id": str(uuid.uuid4()), "name": "Immobilier", "slug": "immobilier", "icon": "home", "color": "#EF4444"},
        {"id": str(uuid.uuid4()), "name": "Maison de Location", "slug": "maison-location", "icon": "key", "color": "#00abf0"},
        {"id": str(uuid.uuid4()), "name": "Véhicules", "slug": "vehicules", "icon": "car", "color": "#6366F1"},
        {"id": str(uuid.uuid4()), "name": "Services", "slug": "services", "icon": "briefcase", "color": "#14B8A6"},
        {"id": str(uuid.uuid4()), "name": "Agriculture", "slug": "agriculture", "icon": "leaf", "color": "#84CC16"},
        {"id": str(uuid.uuid4()), "name": "Beauté & Santé", "slug": "beaute-sante", "icon": "heart", "color": "#EC4899"},
        {"id": str(uuid.uuid4()), "name": "Sports & Loisirs", "slug": "sports-loisirs", "icon": "dumbbell", "color": "#F97316"},
        {"id": str(uuid.uuid4()), "name": "Éducation", "slug": "education", "icon": "book", "color": "#0EA5E9"},
        {"id": str(uuid.uuid4()), "name": "Autres", "slug": "autres", "icon": "more-horizontal", "color": "#6B7280"},
    ]

    created_count = 0
    for cat in default_categories:
        existing = await db.categories.find_one({"slug": cat["slug"]})
        if not existing:
            cat["createdAt"] = datetime.now(timezone.utc).isoformat()
            await db.categories.insert_one(cat)
            created_count += 1

    return {"message": f"{created_count} catégories créées", "total": len(default_categories)}


# ─── SEED ADMIN ───────────────────────────────────────────────────────────────

@api_router.post("/admin/seed-admin")
async def seed_admin():
    """Create default admin account if it doesn't exist"""
    admin_email = "admin@kazimarket.com"
    existing = await db.users.find_one({"email": admin_email})
    if existing:
        return {"message": "Admin already exists"}

    admin_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    admin = {
        "id": admin_id,
        "name": "Admin Kazi Market",
        "email": admin_email,
        "passwordHash": hash_password("Admin@2024!"),
        "role": "ADMIN",
        "isVerified": True,
        "avatarUrl": None,
        "phone": None,
        "location": "Kinshasa, RDC",
        "createdAt": now,
        "updatedAt": now,
    }
    await db.users.insert_one(admin)
    return {"message": "Admin créé", "email": admin_email, "password": "Admin@2024!"}


# ─── HEALTH CHECK ─────────────────────────────────────────────────────────────

@api_router.get("/")
async def root():
    return {"message": "Kazi Market API v1.0", "status": "running"}

@api_router.get("/health")
async def health():
    return {"status": "ok"}

app.include_router(api_router)
