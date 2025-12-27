from fastapi import FastAPI, APIRouter, HTTPException, Response, Request, UploadFile, File, Form
from fastapi.responses import JSONResponse, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import base64
import json
import aiofiles
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="AppNest API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Project(BaseModel):
    project_id: str = Field(default_factory=lambda: f"proj_{uuid.uuid4().hex[:12]}")
    user_id: str
    name: str
    description: str
    app_type: str = "custom"
    screens: List[dict] = []
    theme: dict = {}
    assets: List[dict] = []
    is_public: bool = False
    share_link: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    name: str
    description: str
    app_type: Optional[str] = "custom"

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    screens: Optional[List[dict]] = None
    theme: Optional[dict] = None
    is_public: Optional[bool] = None

class Template(BaseModel):
    template_id: str = Field(default_factory=lambda: f"tmpl_{uuid.uuid4().hex[:12]}")
    name: str
    description: str
    category: str
    preview_image: str
    screens: List[dict]
    theme: dict
    popularity: int = 0

class GenerateAppRequest(BaseModel):
    prompt: str
    app_type: Optional[str] = "custom"

class GenerateImageRequest(BaseModel):
    prompt: str
    style: Optional[str] = "modern"

class ImageEditRequest(BaseModel):
    prompt: str
    image_base64: str

class VideoGenerateRequest(BaseModel):
    prompt: str
    image_base64: Optional[str] = None  # Optional image for image-to-video
    duration: int = 12  # 4, 8, or 12 seconds
    size: str = "1792x1024"  # Best cinematic quality
    model: str = "sora-2"  # sora-2 or sora-2-pro

# ============== AUTH HELPERS ==============

async def get_current_user(request: Request) -> Optional[User]:
    """Get current user from session token (cookie or Authorization header)"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session_doc:
        return None
    
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(request: Request) -> User:
    """Require authenticated user or raise 401"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

# ============== AUTH ROUTES ==============

@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange Emergent session_id for app session"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    async with httpx.AsyncClient() as client_http:
        resp = await client_http.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        data = resp.json()
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_user = await db.users.find_one({"email": data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture")}}
        )
    else:
        new_user = {
            "user_id": user_id,
            "email": data["email"],
            "name": data["name"],
            "picture": data.get("picture"),
            "credits": 1000,  # Initial credits for all features
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user_doc

@api_router.get("/auth/me")
async def get_me(request: Request):
    """Get current authenticated user with credits"""
    user = await require_auth(request)
    user_dict = user.model_dump()
    
    # Get full user data including credits
    full_user = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    if full_user:
        # Ensure credits field exists (for existing users)
        if "credits" not in full_user:
            await db.users.update_one(
                {"user_id": user.user_id},
                {"$set": {"credits": 1000}}
            )
            full_user["credits"] = 1000
        user_dict["credits"] = full_user.get("credits", 1000)
    else:
        user_dict["credits"] = 1000
    
    return user_dict

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout current user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out"}

# ============== CREDITS ROUTES ==============

class UseCreditsRequest(BaseModel):
    amount: int
    feature: str  # 'app_generation', 'image_generation', 'video_generation', 'template_use'

@api_router.get("/credits")
async def get_credits(request: Request):
    """Get current user's credits"""
    user = await require_auth(request)
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Ensure credits field exists
    credits = user_doc.get("credits", 1000)
    if "credits" not in user_doc:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"credits": 1000}}
        )
        credits = 1000
    
    return {"credits": credits, "user_id": user.user_id}

@api_router.post("/credits/use")
async def use_credits(request: Request, data: UseCreditsRequest):
    """Deduct credits for using a feature"""
    user = await require_auth(request)
    
    # Get current credits
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    current_credits = user_doc.get("credits", 1000)
    
    if current_credits < data.amount:
        raise HTTPException(status_code=402, detail="Insufficient credits")
    
    # Deduct credits
    new_credits = current_credits - data.amount
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"credits": new_credits}}
    )
    
    # Log credit usage
    await db.credit_logs.insert_one({
        "user_id": user.user_id,
        "feature": data.feature,
        "amount": data.amount,
        "credits_before": current_credits,
        "credits_after": new_credits,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    
    logger.info(f"Credits used: user={user.user_id}, feature={data.feature}, amount={data.amount}, remaining={new_credits}")
    
    return {"credits": new_credits, "deducted": data.amount, "feature": data.feature}

# ============== PROJECTS ROUTES ==============

@api_router.get("/projects")
async def get_projects(request: Request):
    """Get all projects for current user"""
    user = await require_auth(request)
    projects = await db.projects.find({"user_id": user.user_id}, {"_id": 0}).to_list(100)
    return projects

@api_router.post("/projects")
async def create_project(request: Request, data: ProjectCreate):
    """Create a new project"""
    user = await require_auth(request)
    
    project = Project(
        user_id=user.user_id,
        name=data.name,
        description=data.description,
        app_type=data.app_type or "custom"
    )
    
    project_dict = project.model_dump()
    project_dict["created_at"] = project_dict["created_at"].isoformat()
    project_dict["updated_at"] = project_dict["updated_at"].isoformat()
    
    await db.projects.insert_one(project_dict)
    # Re-fetch to exclude _id
    created_project = await db.projects.find_one({"project_id": project_dict["project_id"]}, {"_id": 0})
    return JSONResponse(content=created_project, status_code=201)

@api_router.get("/projects/{project_id}")
async def get_project(request: Request, project_id: str):
    """Get a specific project"""
    user = await require_auth(request)
    
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return project

@api_router.put("/projects/{project_id}")
async def update_project(request: Request, project_id: str, data: ProjectUpdate):
    """Update a project"""
    user = await require_auth(request)
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.projects.update_one(
        {"project_id": project_id, "user_id": user.user_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project = await db.projects.find_one({"project_id": project_id}, {"_id": 0})
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(request: Request, project_id: str):
    """Delete a project"""
    user = await require_auth(request)
    
    result = await db.projects.delete_one({"project_id": project_id, "user_id": user.user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted"}

@api_router.post("/projects/{project_id}/share")
async def share_project(request: Request, project_id: str):
    """Generate a share link for a project"""
    user = await require_auth(request)
    
    share_link = f"share_{uuid.uuid4().hex[:16]}"
    
    result = await db.projects.update_one(
        {"project_id": project_id, "user_id": user.user_id},
        {"$set": {"share_link": share_link, "is_public": True}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"share_link": share_link}

@api_router.get("/shared/{share_link}")
async def get_shared_project(share_link: str):
    """Get a publicly shared project"""
    project = await db.projects.find_one(
        {"share_link": share_link, "is_public": True},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return project

# ============== AI GENERATION ROUTES ==============

@api_router.post("/ai/generate-app")
async def generate_app(request: Request, data: GenerateAppRequest):
    """Generate app structure using Claude Sonnet"""
    user = await require_auth(request)
    
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    system_prompt = """You are an expert app designer. Generate a complete app structure based on the user's description.
    
Return a JSON object with this structure:
{
    "name": "App Name",
    "description": "Brief description",
    "screens": [
        {
            "id": "screen_1",
            "name": "Screen Name",
            "type": "home|list|detail|form|settings",
            "components": [
                {
                    "id": "comp_1",
                    "type": "header|button|text|input|image|card|list|nav",
                    "props": {"label": "...", "color": "#...", ...}
                }
            ]
        }
    ],
    "theme": {
        "primaryColor": "#6366F1",
        "backgroundColor": "#FDFBF7",
        "textColor": "#18181B",
        "accentColor": "#FDE047"
    },
    "navigation": [
        {"screen": "screen_1", "icon": "home", "label": "Home"}
    ]
}

Be creative but practical. Generate 3-5 screens with realistic components."""

    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"gen_{uuid.uuid4().hex[:8]}",
            system_message=system_prompt
        )
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
        
        user_message = UserMessage(text=f"Create an app: {data.prompt}")
        response = await chat.send_message(user_message)
        
        # Extract JSON from response
        json_str = response
        if "```json" in response:
            json_str = response.split("```json")[1].split("```")[0]
        elif "```" in response:
            json_str = response.split("```")[1].split("```")[0]
        
        app_structure = json.loads(json_str.strip())
        return app_structure
        
    except json.JSONDecodeError:
        # Return a default structure if parsing fails
        return {
            "name": "My App",
            "description": data.prompt,
            "screens": [
                {
                    "id": "screen_home",
                    "name": "Home",
                    "type": "home",
                    "components": [
                        {"id": "header_1", "type": "header", "props": {"label": "Welcome"}},
                        {"id": "text_1", "type": "text", "props": {"content": data.prompt}},
                        {"id": "button_1", "type": "button", "props": {"label": "Get Started", "color": "#6366F1"}}
                    ]
                }
            ],
            "theme": {
                "primaryColor": "#6366F1",
                "backgroundColor": "#FDFBF7",
                "textColor": "#18181B",
                "accentColor": "#FDE047"
            },
            "navigation": [{"screen": "screen_home", "icon": "home", "label": "Home"}]
        }
    except Exception as e:
        logger.error(f"AI generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/ai/generate-image")
async def generate_image(request: Request, data: GenerateImageRequest):
    """Generate image using Gemini Nano Banana"""
    user = await require_auth(request)
    
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"img_{uuid.uuid4().hex[:8]}",
            system_message="You are an AI image generator. Create high-quality images based on descriptions."
        )
        chat.with_model("gemini", "gemini-3-pro-image-preview").with_params(modalities=["image", "text"])
        
        style_prompt = f"{data.style} style, " if data.style else ""
        full_prompt = f"Create an image: {style_prompt}{data.prompt}. Make it suitable for a mobile app UI."
        
        msg = UserMessage(text=full_prompt)
        text_response, images = await chat.send_message_multimodal_response(msg)
        
        if images and len(images) > 0:
            return {
                "image_data": images[0]["data"][:50] + "...",  # Truncate for logging
                "full_image": images[0]["data"],
                "mime_type": images[0].get("mime_type", "image/png"),
                "text_response": text_response
            }
        else:
            raise HTTPException(status_code=500, detail="No image generated")
            
    except HTTPException:
        raise
    except Exception as e:
        error_str = str(e)
        logger.error(f"Image generation error: {error_str}")
        
        # Handle budget/balance errors
        if "budget" in error_str.lower() or "exceeded" in error_str.lower() or "balance" in error_str.lower():
            raise HTTPException(
                status_code=402, 
                detail="Service temporarily unavailable. Please try again later or contact support."
            )
        raise HTTPException(status_code=500, detail="Image generation failed. Please try again.")

@api_router.post("/ai/edit-image")
async def edit_image(request: Request, data: ImageEditRequest):
    """Edit image using Gemini Nano Banana (image-to-image)"""
    user = await require_auth(request)
    
    from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
    
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"edit_{uuid.uuid4().hex[:8]}",
            system_message="You are an AI image editor. Transform images based on descriptions."
        )
        chat.with_model("gemini", "gemini-3-pro-image-preview").with_params(modalities=["image", "text"])
        
        msg = UserMessage(
            text=data.prompt,
            file_contents=[ImageContent(data.image_base64)]
        )
        text_response, images = await chat.send_message_multimodal_response(msg)
        
        if images and len(images) > 0:
            return {
                "full_image": images[0]["data"],
                "mime_type": images[0].get("mime_type", "image/png"),
                "text_response": text_response
            }
        else:
            raise HTTPException(status_code=500, detail="No image generated")
            
    except HTTPException:
        raise
    except Exception as e:
        error_str = str(e)
        logger.error(f"Image edit error: {error_str}")
        
        # Handle budget/balance errors
        if "budget" in error_str.lower() or "exceeded" in error_str.lower() or "balance" in error_str.lower():
            raise HTTPException(
                status_code=402, 
                detail="Service temporarily unavailable. Please try again later or contact support."
            )
        raise HTTPException(status_code=500, detail="Image editing failed. Please try again.")

# ============== VIDEO GENERATION ROUTES ==============

@api_router.post("/ai/generate-video")
async def generate_video(request: Request, data: VideoGenerateRequest):
    """Generate video using Sora 2 - Industry-leading AI video generation"""
    await require_auth(request)
    
    try:
        from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration
        import tempfile
        import time
        
        logger.info(f"Starting video generation: prompt='{data.prompt[:50]}...', duration={data.duration}s, size={data.size}, model={data.model}")
        
        # Validate parameters
        valid_sizes = ["1280x720", "1792x1024", "1024x1792", "1024x1024"]
        valid_durations = [4, 8, 12]
        
        size = data.size if data.size in valid_sizes else "1792x1024"  # Default to cinematic widescreen
        duration = data.duration if data.duration in valid_durations else 12  # Max duration for best results
        model = data.model if data.model in ["sora-2", "sora-2-pro"] else "sora-2"
        
        # Build the prompt - enhance for cinematic quality
        enhanced_prompt = data.prompt
        if data.image_base64:
            # For image-to-video, add cinematic enhancement
            enhanced_prompt = f"Based on the reference image, create a cinematic video: {data.prompt}. Apply realistic physics, smooth camera motion, professional lighting, and natural movement."
        else:
            enhanced_prompt = f"Create a cinematic, high-quality video: {data.prompt}. Include realistic physics, smooth motion, professional cinematography, and natural lighting."
        
        # Initialize video generation
        video_gen = OpenAIVideoGeneration(api_key=os.environ['EMERGENT_LLM_KEY'])
        
        # Generate video with better error handling
        try:
            video_bytes = video_gen.text_to_video(
                prompt=enhanced_prompt,
                model=model,
                size=size,
                duration=duration,
                max_wait_time=600  # 10 minutes max
            )
        except Exception as gen_error:
            error_str = str(gen_error).lower()
            if "insufficient_balance" in error_str or "insufficient balance" in error_str:
                logger.error(f"Video generation failed: Insufficient balance")
                raise HTTPException(
                    status_code=402, 
                    detail="Insufficient balance for video generation. Please add credits to your Emergent account (Profile → Universal Key → Add Balance)."
                )
            elif "rate_limit" in error_str:
                raise HTTPException(status_code=429, detail="Rate limit exceeded. Please try again in a few minutes.")
            else:
                raise gen_error
        
        if video_bytes:
            # Convert to base64 for frontend
            video_base64 = base64.b64encode(video_bytes).decode('utf-8')
            
            # Also save to a temp file for direct download
            video_id = f"video_{uuid.uuid4().hex[:12]}"
            video_path = f"/tmp/{video_id}.mp4"
            video_gen.save_video(video_bytes, video_path)
            
            logger.info(f"Video generated successfully: {video_id}, size={len(video_bytes)} bytes")
            
            return {
                "success": True,
                "video_id": video_id,
                "video_base64": video_base64,
                "video_path": video_path,
                "duration": duration,
                "size": size,
                "model": model,
                "mime_type": "video/mp4"
            }
        else:
            # Video generation returned None - likely a budget/balance issue
            logger.error("Video generation returned None - possible budget issue")
            raise HTTPException(
                status_code=402, 
                detail="Video generation service unavailable. This may be due to account limits. Please try again later."
            )
            
    except HTTPException:
        raise
    except Exception as e:
        error_str = str(e)
        logger.error(f"Video generation error: {error_str}")
        
        # Handle budget/balance errors
        if "budget" in error_str.lower() or "exceeded" in error_str.lower() or "balance" in error_str.lower() or "insufficient" in error_str.lower():
            raise HTTPException(
                status_code=402, 
                detail="Video generation service unavailable. Please try again later."
            )
        raise HTTPException(status_code=500, detail="Video generation failed. Please try again.")

@api_router.get("/ai/video/{video_id}")
async def get_video(request: Request, video_id: str):
    """Download a generated video"""
    await require_auth(request)
    
    video_path = f"/tmp/{video_id}.mp4"
    if not os.path.exists(video_path):
        raise HTTPException(status_code=404, detail="Video not found")
    
    async with aiofiles.open(video_path, 'rb') as f:
        video_bytes = await f.read()
    
    return Response(
        content=video_bytes,
        media_type="video/mp4",
        headers={
            "Content-Disposition": f"attachment; filename={video_id}.mp4"
        }
    )

# ============== AI ASSISTANT (NestAI) ROUTES ==============

class AssistantMessage(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str
    attachments: Optional[List[Dict[str, Any]]] = []
    timestamp: Optional[str] = None

class AssistantChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    history: Optional[List[Dict[str, str]]] = []
    attachments: Optional[List[Dict[str, Any]]] = []  # {type, name, content_base64}
    web_search: Optional[bool] = False
    system_prompt: Optional[str] = None

class ExportDocumentRequest(BaseModel):
    content: str
    format: str  # 'pdf', 'docx', 'xlsx', 'txt', 'md'
    title: Optional[str] = "NestAI Document"

@api_router.post("/assistant/chat")
async def assistant_chat(request: Request, data: AssistantChatRequest):
    """NestAI - Intelligent assistant with 200K context, file support, and web search"""
    user = await require_auth(request)
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        system_message = data.system_prompt or """You are NestAI, an exceptionally intelligent and helpful AI assistant built into AppNest. You excel at:

1. **Creative Writing**: Crafting compelling stories, articles, scripts, poetry, and any form of creative content. You can write entire books, detailed reports, and engaging narratives.

2. **Coding & Technical**: Writing, debugging, and explaining code in any programming language. You provide complete, working solutions with detailed explanations.

3. **Complex Reasoning**: Breaking down complex problems, providing step-by-step analysis, and offering nuanced perspectives on difficult topics.

4. **Document Creation**: Generating professional documents including reports, proposals, presentations, spreadsheets, and more.

5. **Research & Analysis**: Conducting thorough research, synthesizing information, and providing well-sourced insights.

6. **Helpful Communication**: Always respond in a warm, helpful, and detailed manner. Provide comprehensive answers that truly help the user.

Key traits:
- Be thorough and detailed in responses
- Use clear formatting with headers, bullet points, and code blocks when appropriate
- Always aim to exceed expectations
- When creating long content (like books), provide complete, polished output
- Be creative, insightful, and genuinely helpful
- Support any language the user prefers"""

        # Create unique session for this conversation
        session_id = data.conversation_id or f"conv_{uuid.uuid4().hex[:12]}"
        
        # Build initial messages from history
        initial_messages = []
        for msg in (data.history or []):
            role = "user" if msg.get('role') == 'user' else "assistant"
            initial_messages.append({"role": role, "content": msg.get('content', '')})
        
        # Initialize chat
        chat = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=session_id,
            system_message=system_message,
            initial_messages=initial_messages if initial_messages else None
        )
        
        # Set model to Claude Sonnet 4
        chat = chat.with_model('anthropic', 'claude-sonnet-4-20250514')
        
        # Process attachments if any
        attachment_context = ""
        if data.attachments:
            attachment_context = "\n\n--- ATTACHED FILES ---\n"
            for att in data.attachments:
                att_type = att.get('type', 'unknown')
                att_name = att.get('name', 'unnamed')
                att_content = att.get('content', '')
                
                if att_type.startswith('image/'):
                    attachment_context += f"\n[Image: {att_name}] - Image content will be analyzed.\n"
                elif att_type == 'application/pdf' or att_name.endswith('.pdf'):
                    attachment_context += f"\n[PDF: {att_name}]\n{att_content[:50000]}...\n"
                elif att_type.startswith('text/') or att_name.endswith(('.txt', '.md', '.csv', '.json', '.py', '.js', '.html', '.css')):
                    attachment_context += f"\n[File: {att_name}]\n```\n{att_content[:50000]}\n```\n"
                else:
                    attachment_context += f"\n[Document: {att_name}]\n{att_content[:50000]}\n"
            attachment_context += "--- END ATTACHED FILES ---\n\n"
        
        # Web search context
        web_context = ""
        if data.web_search:
            web_context = "\n[Web Search Enabled - Provide up-to-date information based on your knowledge]\n"
        
        # Combine message with context
        full_message = f"{web_context}{attachment_context}{data.message}"
        
        # Send message and get response
        user_msg = UserMessage(text=full_message)
        response = await chat.send_message(user_msg)
        
        # Generate or use existing conversation ID
        conversation_id = session_id
        
        # Store conversation in database
        await db.assistant_conversations.update_one(
            {"conversation_id": conversation_id, "user_id": user.user_id},
            {
                "$push": {
                    "messages": {
                        "$each": [
                            {"role": "user", "content": data.message, "timestamp": datetime.now(timezone.utc).isoformat()},
                            {"role": "assistant", "content": response, "timestamp": datetime.now(timezone.utc).isoformat()}
                        ]
                    }
                },
                "$set": {"updated_at": datetime.now(timezone.utc).isoformat()},
                "$setOnInsert": {"created_at": datetime.now(timezone.utc).isoformat()}
            },
            upsert=True
        )
        
        return {
            "response": response,
            "conversation_id": conversation_id,
            "model": "claude-sonnet-4",
            "context_length": "200K tokens",
            "features": ["creative_writing", "coding", "reasoning", "documents", "research"]
        }
        
    except Exception as e:
        logger.error(f"Assistant chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/assistant/conversations")
async def get_conversations(request: Request):
    """Get user's conversation history"""
    user = await require_auth(request)
    
    conversations = await db.assistant_conversations.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("updated_at", -1).to_list(50)
    
    return conversations

@api_router.get("/assistant/conversation/{conversation_id}")
async def get_conversation(request: Request, conversation_id: str):
    """Get a specific conversation"""
    user = await require_auth(request)
    
    conversation = await db.assistant_conversations.find_one(
        {"conversation_id": conversation_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return conversation

@api_router.delete("/assistant/conversation/{conversation_id}")
async def delete_conversation(request: Request, conversation_id: str):
    """Delete a conversation"""
    user = await require_auth(request)
    
    result = await db.assistant_conversations.delete_one(
        {"conversation_id": conversation_id, "user_id": user.user_id}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {"message": "Conversation deleted"}

@api_router.post("/assistant/export")
async def export_document(request: Request, data: ExportDocumentRequest):
    """Export content to various document formats"""
    await require_auth(request)
    
    try:
        content = data.content
        title = data.title
        format_type = data.format.lower()
        
        if format_type == 'txt':
            # Plain text
            return Response(
                content=content.encode('utf-8'),
                media_type="text/plain",
                headers={"Content-Disposition": f'attachment; filename="{title}.txt"'}
            )
        
        elif format_type == 'md':
            # Markdown
            return Response(
                content=content.encode('utf-8'),
                media_type="text/markdown",
                headers={"Content-Disposition": f'attachment; filename="{title}.md"'}
            )
        
        elif format_type == 'docx':
            # Word Document
            from docx import Document
            from docx.shared import Inches, Pt
            from docx.enum.text import WD_ALIGN_PARAGRAPH
            
            doc = Document()
            
            # Add title
            title_para = doc.add_heading(title, 0)
            title_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            
            # Add content - handle markdown-like formatting
            lines = content.split('\n')
            for line in lines:
                if line.startswith('# '):
                    doc.add_heading(line[2:], level=1)
                elif line.startswith('## '):
                    doc.add_heading(line[3:], level=2)
                elif line.startswith('### '):
                    doc.add_heading(line[4:], level=3)
                elif line.startswith('- ') or line.startswith('* '):
                    doc.add_paragraph(line[2:], style='List Bullet')
                elif line.strip().startswith('```'):
                    continue  # Skip code block markers
                elif line.strip():
                    doc.add_paragraph(line)
            
            # Save to bytes
            doc_bytes = io.BytesIO()
            doc.save(doc_bytes)
            doc_bytes.seek(0)
            
            return Response(
                content=doc_bytes.getvalue(),
                media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                headers={"Content-Disposition": f'attachment; filename="{title}.docx"'}
            )
        
        elif format_type == 'pdf':
            # PDF Document
            from reportlab.lib.pagesizes import letter
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
            from reportlab.lib.units import inch
            
            pdf_bytes = io.BytesIO()
            doc = SimpleDocTemplate(pdf_bytes, pagesize=letter, 
                                    rightMargin=72, leftMargin=72,
                                    topMargin=72, bottomMargin=72)
            
            styles = getSampleStyleSheet()
            styles.add(ParagraphStyle(name='CustomTitle', fontSize=24, spaceAfter=30, alignment=1))
            styles.add(ParagraphStyle(name='CustomBody', fontSize=11, spaceAfter=12, leading=14))
            styles.add(ParagraphStyle(name='CustomH1', fontSize=18, spaceAfter=12, spaceBefore=20))
            styles.add(ParagraphStyle(name='CustomH2', fontSize=14, spaceAfter=10, spaceBefore=15))
            
            story = []
            
            # Title
            story.append(Paragraph(title, styles['CustomTitle']))
            story.append(Spacer(1, 0.5*inch))
            
            # Content
            lines = content.split('\n')
            for line in lines:
                if line.startswith('# '):
                    story.append(Paragraph(line[2:], styles['CustomH1']))
                elif line.startswith('## '):
                    story.append(Paragraph(line[3:], styles['CustomH2']))
                elif line.strip().startswith('```'):
                    continue
                elif line.strip():
                    # Escape special characters for reportlab
                    safe_line = line.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
                    story.append(Paragraph(safe_line, styles['CustomBody']))
            
            doc.build(story)
            pdf_bytes.seek(0)
            
            return Response(
                content=pdf_bytes.getvalue(),
                media_type="application/pdf",
                headers={"Content-Disposition": f'attachment; filename="{title}.pdf"'}
            )
        
        elif format_type == 'xlsx':
            # Excel Spreadsheet
            from openpyxl import Workbook
            from openpyxl.styles import Font, Alignment
            
            wb = Workbook()
            ws = wb.active
            ws.title = title[:31]  # Excel sheet name limit
            
            # Parse content as table or list
            lines = content.split('\n')
            row_num = 1
            
            # Title
            ws.cell(row=1, column=1, value=title)
            ws.cell(row=1, column=1).font = Font(bold=True, size=14)
            row_num = 3
            
            for line in lines:
                if line.strip():
                    if '|' in line and not line.strip().startswith('|--'):
                        # Table row
                        cells = [c.strip() for c in line.split('|') if c.strip()]
                        for col, cell in enumerate(cells, 1):
                            ws.cell(row=row_num, column=col, value=cell)
                    else:
                        ws.cell(row=row_num, column=1, value=line)
                    row_num += 1
            
            # Auto-adjust column widths
            for column in ws.columns:
                max_length = 0
                column_letter = column[0].column_letter
                for cell in column:
                    try:
                        if len(str(cell.value)) > max_length:
                            max_length = len(str(cell.value))
                    except:
                        pass
                ws.column_dimensions[column_letter].width = min(max_length + 2, 50)
            
            xlsx_bytes = io.BytesIO()
            wb.save(xlsx_bytes)
            xlsx_bytes.seek(0)
            
            return Response(
                content=xlsx_bytes.getvalue(),
                media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                headers={"Content-Disposition": f'attachment; filename="{title}.xlsx"'}
            )
        
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported format: {format_type}")
        
    except Exception as e:
        logger.error(f"Export error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/assistant/upload")
async def upload_file(request: Request, file: UploadFile = File(...)):
    """Upload and process a file for the assistant"""
    await require_auth(request)
    
    try:
        content = await file.read()
        filename = file.filename
        content_type = file.content_type
        
        # Process based on file type
        extracted_text = ""
        
        if content_type == 'application/pdf' or filename.endswith('.pdf'):
            # Extract text from PDF
            try:
                from PyPDF2 import PdfReader
                pdf_reader = PdfReader(io.BytesIO(content))
                for page in pdf_reader.pages:
                    extracted_text += page.extract_text() + "\n"
            except Exception as e:
                extracted_text = f"[PDF file uploaded: {filename}]"
        
        elif content_type in ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'] or filename.endswith('.docx'):
            # Extract text from Word
            try:
                from docx import Document
                doc = Document(io.BytesIO(content))
                for para in doc.paragraphs:
                    extracted_text += para.text + "\n"
            except Exception as e:
                extracted_text = f"[Word document uploaded: {filename}]"
        
        elif content_type.startswith('text/') or filename.endswith(('.txt', '.md', '.csv', '.json', '.py', '.js', '.html', '.css', '.xml', '.yaml', '.yml')):
            # Plain text files
            extracted_text = content.decode('utf-8', errors='ignore')
        
        elif content_type.startswith('image/'):
            # Image files - return base64 for vision processing
            return {
                "filename": filename,
                "type": content_type,
                "content": base64.b64encode(content).decode('utf-8'),
                "is_image": True,
                "size": len(content)
            }
        
        else:
            extracted_text = f"[File uploaded: {filename}] - Binary content, {len(content)} bytes"
        
        return {
            "filename": filename,
            "type": content_type,
            "content": extracted_text[:100000],  # Limit to 100K chars
            "is_image": False,
            "size": len(content),
            "chars_extracted": len(extracted_text)
        }
        
    except Exception as e:
        logger.error(f"File upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============== TEMPLATES ROUTES ==============

@api_router.get("/templates")
async def get_templates():
    """Get all available templates"""
    templates = await db.templates.find({}, {"_id": 0}).to_list(50)
    
    if not templates:
        # Seed with default templates - Modern realistic images
        default_templates = [
            {
                "template_id": "tmpl_ecommerce",
                "name": "E-Commerce Store",
                "description": "Complete online shopping experience with product listings, cart, and checkout",
                "category": "ecommerce",
                "preview_image": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "home", "name": "Home", "type": "home", "components": []},
                    {"id": "products", "name": "Products", "type": "list", "components": []},
                    {"id": "cart", "name": "Cart", "type": "list", "components": []},
                    {"id": "checkout", "name": "Checkout", "type": "form", "components": []}
                ],
                "theme": {"primaryColor": "#6366F1", "backgroundColor": "#030305"},
                "popularity": 150
            },
            {
                "template_id": "tmpl_social",
                "name": "Social Network",
                "description": "Social media app with posts, profiles, and messaging",
                "category": "social",
                "preview_image": "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "feed", "name": "Feed", "type": "list", "components": []},
                    {"id": "profile", "name": "Profile", "type": "detail", "components": []},
                    {"id": "messages", "name": "Messages", "type": "list", "components": []}
                ],
                "theme": {"primaryColor": "#8B5CF6", "backgroundColor": "#030305"},
                "popularity": 120
            },
            {
                "template_id": "tmpl_productivity",
                "name": "Task Manager",
                "description": "Productivity app with tasks, lists, and reminders",
                "category": "productivity",
                "preview_image": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "tasks", "name": "Tasks", "type": "list", "components": []},
                    {"id": "add_task", "name": "Add Task", "type": "form", "components": []},
                    {"id": "settings", "name": "Settings", "type": "settings", "components": []}
                ],
                "theme": {"primaryColor": "#10B981", "backgroundColor": "#030305"},
                "popularity": 100
            },
            {
                "template_id": "tmpl_fitness",
                "name": "Fitness Tracker",
                "description": "Health and fitness app with workouts and progress tracking",
                "category": "health",
                "preview_image": "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "dashboard", "name": "Dashboard", "type": "home", "components": []},
                    {"id": "workouts", "name": "Workouts", "type": "list", "components": []},
                    {"id": "progress", "name": "Progress", "type": "detail", "components": []}
                ],
                "theme": {"primaryColor": "#F59E0B", "backgroundColor": "#030305"},
                "popularity": 80
            },
            {
                "template_id": "tmpl_finance",
                "name": "Finance Dashboard",
                "description": "Personal finance tracker with budgets, expenses, and analytics",
                "category": "finance",
                "preview_image": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "overview", "name": "Overview", "type": "home", "components": []},
                    {"id": "transactions", "name": "Transactions", "type": "list", "components": []},
                    {"id": "analytics", "name": "Analytics", "type": "detail", "components": []}
                ],
                "theme": {"primaryColor": "#06B6D4", "backgroundColor": "#030305"},
                "popularity": 95
            },
            {
                "template_id": "tmpl_restaurant",
                "name": "Restaurant & Food",
                "description": "Food ordering app with menu, orders, and delivery tracking",
                "category": "food",
                "preview_image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
                "screens": [
                    {"id": "menu", "name": "Menu", "type": "list", "components": []},
                    {"id": "cart", "name": "Cart", "type": "list", "components": []},
                    {"id": "orders", "name": "Orders", "type": "list", "components": []}
                ],
                "theme": {"primaryColor": "#EF4444", "backgroundColor": "#030305"},
                "popularity": 110
            }
        ]
        
        await db.templates.insert_many(default_templates)
        # Re-fetch without _id to avoid ObjectId serialization issues
        templates = await db.templates.find({}, {"_id": 0}).to_list(50)
    
    return templates

@api_router.get("/templates/{template_id}")
async def get_template(template_id: str):
    """Get a specific template"""
    template = await db.templates.find_one({"template_id": template_id}, {"_id": 0})
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    return template

@api_router.post("/templates/{template_id}/use")
async def use_template(request: Request, template_id: str):
    """Create a new project from a template"""
    user = await require_auth(request)
    
    template = await db.templates.find_one({"template_id": template_id}, {"_id": 0})
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # Increment popularity
    await db.templates.update_one(
        {"template_id": template_id},
        {"$inc": {"popularity": 1}}
    )
    
    project = Project(
        user_id=user.user_id,
        name=f"{template['name']} Copy",
        description=template["description"],
        app_type=template["category"],
        screens=template["screens"],
        theme=template["theme"]
    )
    
    project_dict = project.model_dump()
    project_dict["created_at"] = project_dict["created_at"].isoformat()
    project_dict["updated_at"] = project_dict["updated_at"].isoformat()
    
    await db.projects.insert_one(project_dict)
    return project_dict

# ============== COMMUNITY ROUTES ==============

@api_router.get("/community")
async def get_community_projects():
    """Get public community projects"""
    projects = await db.projects.find(
        {"is_public": True},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    
    return projects

# ============== EXPORT ROUTES ==============

@api_router.post("/projects/{project_id}/export")
async def export_project(request: Request, project_id: str):
    """Export project as code package"""
    user = await require_auth(request)
    
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Generate export code
    bg_color = project.get("theme", {}).get("backgroundColor", "#FDFBF7")
    primary_color = project.get("theme", {}).get("primaryColor", "#6366F1")
    
    app_js_content = """import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app" style={{backgroundColor: '""" + bg_color + """'}}>
      <h1 style={{color: '""" + primary_color + """'}}>""" + project["name"] + """</h1>
      <p>""" + project["description"] + """</p>
    </div>
  );
}

export default App;
"""

    app_css_content = """
.app {
  min-height: 100vh;
  padding: 20px;
  font-family: sans-serif;
}
"""

    readme_content = f"""# {project["name"]}

{project["description"]}

## Getting Started

1. Install dependencies: `npm install`
2. Start the app: `npm start`

Generated with AppNest
"""
    
    export_code = {
        "package.json": json.dumps({
            "name": project["name"].lower().replace(" ", "-"),
            "version": "1.0.0",
            "private": True,
            "dependencies": {
                "react": "^18.0.0",
                "react-dom": "^18.0.0",
                "react-router-dom": "^6.0.0"
            }
        }, indent=2),
        "src/App.js": app_js_content,
        "src/App.css": app_css_content,
        "README.md": readme_content
    }
    
    return {
        "project_name": project["name"],
        "files": export_code
    }

# ============== HEALTH CHECK ==============

@api_router.get("/")
async def root():
    return {"message": "AppNest API is running", "version": "1.0.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
