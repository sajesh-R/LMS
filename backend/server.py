from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, UploadFile, File, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import RedirectResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from bson import ObjectId
import base64
from io import BytesIO
import random
import string
import httpx
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'gpgt_super_secret_key_2025_uae_secure')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Stripe Config
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', 'sk_test_emergent')

# SendGrid Config
SENDGRID_API_KEY = os.environ.get('SENDGRID_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'noreply@gpgt.ae')
ADMIN_EMAIL = 'ajith@lenokinfotech'

# Frontend URL for redirects
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'https://address-google-flow.preview.emergentagent.com')

# Google OAuth Configuration (using Emergent's Google OAuth)
GOOGLE_CLIENT_ID = os.environ.get('GOOGLE_CLIENT_ID', '')
GOOGLE_CLIENT_SECRET = os.environ.get('GOOGLE_CLIENT_SECRET', '')

app = FastAPI(title="GPGT E-Commerce API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: Optional[str] = None
    role: str = "customer"
    created_at: str

class AddressModel(BaseModel):
    full_name: str
    phone: str
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    emirate: str
    postal_code: Optional[str] = None
    country: str = "UAE"

class ProductCreate(BaseModel):
    name: str
    name_ar: Optional[str] = None
    description: str
    description_ar: Optional[str] = None
    price: float
    offer_price: Optional[float] = None
    category_id: str
    sku: str
    stock: int = 0
    images: List[str] = []
    brand: Optional[str] = None
    specifications: Optional[Dict[str, str]] = {}
    highlights: Optional[List[str]] = []
    box_contents: Optional[List[str]] = []
    faqs: Optional[List[Dict[str, str]]] = []
    is_active: bool = True
    is_featured: bool = False

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    name_ar: Optional[str] = None
    description: Optional[str] = None
    description_ar: Optional[str] = None
    price: Optional[float] = None
    offer_price: Optional[float] = None
    category_id: Optional[str] = None
    sku: Optional[str] = None
    stock: Optional[int] = None
    images: Optional[List[str]] = None
    brand: Optional[str] = None
    specifications: Optional[Dict[str, str]] = None
    highlights: Optional[List[str]] = None
    box_contents: Optional[List[str]] = None
    faqs: Optional[List[Dict[str, str]]] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None

class CategoryCreate(BaseModel):
    name: str
    name_ar: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[str] = None
    is_active: bool = True

class CartItem(BaseModel):
    product_id: str
    quantity: int

class OrderCreate(BaseModel):
    items: List[CartItem]
    shipping_address: AddressModel
    billing_address: Optional[AddressModel] = None
    payment_method: str = "card"  # card, cod
    notes: Optional[str] = None

class SettingsUpdate(BaseModel):
    payment_enabled: Optional[bool] = None
    cod_enabled: Optional[bool] = None
    vat_percentage: Optional[float] = None
    flat_shipping_rate: Optional[float] = None
    free_shipping_threshold: Optional[float] = None
    company_name: Optional[str] = None
    company_address: Optional[str] = None
    company_phone: Optional[str] = None
    company_email: Optional[str] = None
    company_trn: Optional[str] = None
    whatsapp_number: Optional[str] = None
    delivery_emirates: Optional[List[str]] = None
    admin_notification_email: Optional[str] = None
    # Firebase Email Settings
    firebase_enabled: Optional[bool] = None
    firebase_api_key: Optional[str] = None
    firebase_project_id: Optional[str] = None
    firebase_auth_domain: Optional[str] = None

class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

# ==================== OTP MODELS ====================

class OTPVerifyRequest(BaseModel):
    otp: str

class ResendOTPRequest(BaseModel):
    type: str = "email"  # email or phone (future)

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, role: str = "customer") -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    payload = decode_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
    return user

async def require_auth(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Authentication required")
    payload = decode_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def require_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await require_auth(credentials)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ==================== OTP HELPER FUNCTIONS ====================

def generate_otp(length: int = 6) -> str:
    """Generate a random numeric OTP"""
    return ''.join(random.choices(string.digits, k=length))

async def send_otp_email(email: str, otp: str, user_name: str = "User"):
    """Send OTP verification email using SendGrid or Firebase"""
    settings = await get_settings()
    
    # Check if Firebase is enabled and configured
    firebase_enabled = settings.get("firebase_enabled", False)
    firebase_api_key = settings.get("firebase_api_key", "")
    
    if firebase_enabled and firebase_api_key:
        # Use Firebase for sending email (via Firebase REST API)
        try:
            import requests
            # Firebase doesn't directly send custom emails, so we'll use a workaround
            # In production, you'd use Firebase Functions or a custom SMTP setup
            # For now, we'll fall back to SendGrid if Firebase email isn't fully configured
            logger.info("Firebase email sending - falling back to SendGrid for OTP")
        except Exception as e:
            logger.error(f"Firebase email error: {e}")
    
    # Default: Use SendGrid
    if not SENDGRID_API_KEY:
        logger.warning("SendGrid API key not configured, skipping OTP email")
        return False
    
    try:
        company_name = settings.get("company_name", "Grand Palace General Trading")
        html_content = f"""
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2a4a70 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: #d4af37; margin: 0; font-size: 28px;">{company_name}</h1>
                <p style="color: #ffffff; margin: 10px 0 0;">Email Verification</p>
            </div>
            <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
                <h2 style="color: #1e3a5f; margin-top: 0;">Hello {user_name},</h2>
                <p style="color: #555; line-height: 1.6;">Thank you for registering with us. Please use the following OTP to verify your email address:</p>
                
                <div style="background: linear-gradient(135deg, #d4af37 0%, #f0d78c 100%); padding: 20px; text-align: center; border-radius: 10px; margin: 30px 0;">
                    <span style="font-size: 36px; font-weight: bold; color: #1e3a5f; letter-spacing: 8px;">{otp}</span>
                </div>
                
                <p style="color: #888; font-size: 14px; text-align: center;">This OTP is valid for <strong>5 minutes</strong>.</p>
                
                <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin-top: 20px;">
                    <p style="color: #856404; margin: 0; font-size: 13px;">
                        <strong>Security Tip:</strong> Never share this OTP with anyone. Our team will never ask for your OTP.
                    </p>
                </div>
            </div>
            <div style="background: #1e3a5f; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
                <p style="color: #ffffff; margin: 0; font-size: 12px;">If you didn't request this verification, please ignore this email.</p>
                <p style="color: #d4af37; margin: 10px 0 0; font-size: 12px;">{company_name} - Your Trusted Partner</p>
            </div>
        </body>
        </html>
        """
        
        message = Mail(
            from_email=SENDER_EMAIL,
            to_emails=email,
            subject=f"Email Verification OTP - {company_name}",
            html_content=html_content
        )
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        sg.send(message)
        logger.info(f"OTP email sent to {email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send OTP email: {e}")
        return False

OTP_EXPIRY_MINUTES = 5
OTP_MAX_ATTEMPTS = 3
OTP_RESEND_COOLDOWN_SECONDS = 30
OTP_LOCK_MINUTES = 15

async def get_settings():
    default_settings = {
        "id": "global",
        "payment_enabled": True,
        "cod_enabled": True,
        "vat_percentage": 5.0,
        "flat_shipping_rate": 25.0,
        "free_shipping_threshold": 500.0,
        "company_name": "Grand Palace General Trading",
        "company_address": "Dubai, UAE",
        "company_phone": "+971 4 456 7890",
        "company_email": "info@gpgt.ae",
        "company_trn": "TRN123456789",
        "whatsapp_number": "+971 4 456 7890",
        "delivery_emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"],
        "admin_notification_email": "ajith@lenokinfotech",
        # Firebase settings
        "firebase_enabled": False,
        "firebase_api_key": "",
        "firebase_project_id": "",
        "firebase_auth_domain": ""
    }
    
    settings = await db.settings.find_one({"id": "global"}, {"_id": 0})
    if not settings:
        await db.settings.insert_one(default_settings)
        return default_settings
    
    # Merge default settings with existing settings (add missing fields)
    merged_settings = {**default_settings, **settings}
    return merged_settings

def generate_order_number():
    return f"GPGT-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"

def generate_invoice_number():
    return f"INV-{datetime.now().strftime('%Y%m%d%H%M%S')}-{str(uuid.uuid4())[:4].upper()}"

async def send_order_email(order: dict, to_admin: bool = False):
    """Send order notification email"""
    if not SENDGRID_API_KEY:
        logger.warning("SendGrid API key not configured, skipping email")
        return False
    
    settings = await get_settings()
    
    # Use admin_notification_email if sending to admin, otherwise customer email
    if to_admin:
        recipient = settings.get("admin_notification_email") or ADMIN_EMAIL
    else:
        recipient = order.get("customer_email")
    
    if not recipient:
        return False
    
    # Check if payment is disabled - add notice to admin emails
    payment_disabled_notice = ""
    if to_admin and not settings.get("payment_enabled", True):
        payment_disabled_notice = """
        <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
            <strong style="color: #856404;">Payment Gateway Disabled</strong>
            <p style="color: #856404; margin: 5px 0 0;">This order requires manual payment processing. Please contact the customer to arrange payment.</p>
        </div>
        """
    
    subject = f"New Order #{order['order_number']} - Action Required" if to_admin and not settings.get("payment_enabled", True) else (
        f"New Order #{order['order_number']}" if to_admin else f"Order Confirmation - #{order['order_number']}"
    )
    
    items_html = ""
    for item in order.get("items", []):
        items_html += f"""
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">{item['product_name']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item['quantity']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">AED {item['unit_price']:.2f}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">AED {item['total_price']:.2f}</td>
        </tr>
        """
    
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2a4a70 100%); padding: 20px; text-align: center;">
            <h1 style="color: #d4af37; margin: 0;">Grand Palace General Trading</h1>
            <p style="color: #fff; margin: 5px 0;">Quality Building Materials</p>
        </div>
        
        <div style="padding: 20px;">
            {payment_disabled_notice}
            <h2 style="color: #1e3a5f;">Order #{order['order_number']}</h2>
            <p><strong>Date:</strong> {order.get('created_at', '')}</p>
            <p><strong>Status:</strong> {order.get('status', 'pending').upper()}</p>
            <p><strong>Payment Method:</strong> {order.get('payment_method', 'card').upper()}</p>
            
            <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Order Items</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f5f5f5;">
                        <th style="padding: 10px; text-align: left;">Product</th>
                        <th style="padding: 10px; text-align: center;">Qty</th>
                        <th style="padding: 10px; text-align: right;">Price</th>
                        <th style="padding: 10px; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {items_html}
                </tbody>
            </table>
            
            <div style="margin-top: 20px; text-align: right;">
                <p><strong>Subtotal:</strong> AED {order.get('subtotal', 0):.2f}</p>
                <p><strong>VAT (5%):</strong> AED {order.get('vat_amount', 0):.2f}</p>
                <p><strong>Shipping:</strong> AED {order.get('shipping_cost', 0):.2f}</p>
                <p style="font-size: 18px; color: #d4af37;"><strong>Total:</strong> AED {order.get('total', 0):.2f}</p>
            </div>
            
            <h3 style="color: #0a1628; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Shipping Address</h3>
            <p>
                {order.get('shipping_address', {}).get('full_name', '')}<br>
                {order.get('shipping_address', {}).get('address_line1', '')}<br>
                {order.get('shipping_address', {}).get('city', '')}, {order.get('shipping_address', {}).get('emirate', '')}<br>
                {order.get('shipping_address', {}).get('phone', '')}
            </p>
        </div>
        
        <div style="background: #0a1628; padding: 20px; text-align: center; color: #fff;">
            <p style="margin: 0;">Thank you for your order!</p>
            <p style="margin: 5px 0; color: #d4af37;">{settings.get('company_phone', '')}</p>
        </div>
    </body>
    </html>
    """
    
    try:
        message = Mail(from_email=SENDER_EMAIL, to_emails=recipient, subject=subject, html_content=html_content)
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(message)
        return response.status_code == 202
    except Exception as e:
        logger.error(f"Email send failed: {e}")
        return False

async def generate_invoice_pdf(order: dict) -> bytes:
    """Generate PDF invoice for an order"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=30, leftMargin=30, topMargin=30, bottomMargin=30)
    elements = []
    styles = getSampleStyleSheet()
    
    settings = await get_settings()
    
    # Custom styles
    title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=24, textColor=colors.HexColor('#0a1628'), alignment=TA_CENTER)
    header_style = ParagraphStyle('Header', parent=styles['Normal'], fontSize=10, textColor=colors.HexColor('#666666'), alignment=TA_CENTER)
    section_style = ParagraphStyle('Section', parent=styles['Heading2'], fontSize=14, textColor=colors.HexColor('#d4af37'), spaceAfter=10)
    
    # Header
    elements.append(Paragraph(settings.get('company_name', 'Grand Palace General Trading'), title_style))
    elements.append(Paragraph(f"{settings.get('company_address', '')} | {settings.get('company_phone', '')} | TRN: {settings.get('company_trn', '')}", header_style))
    elements.append(Spacer(1, 20))
    
    # Invoice details
    elements.append(Paragraph("TAX INVOICE", section_style))
    invoice_data = [
        ["Invoice Number:", order.get('invoice_number', ''), "Date:", order.get('created_at', '')[:10]],
        ["Order Number:", order.get('order_number', ''), "Status:", order.get('status', '').upper()],
    ]
    invoice_table = Table(invoice_data, colWidths=[100, 150, 80, 150])
    invoice_table.setStyle(TableStyle([
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
    ]))
    elements.append(invoice_table)
    elements.append(Spacer(1, 20))
    
    # Customer details
    elements.append(Paragraph("Bill To:", section_style))
    shipping = order.get('shipping_address', {})
    customer_info = f"{shipping.get('full_name', '')}<br/>{shipping.get('address_line1', '')}<br/>{shipping.get('city', '')}, {shipping.get('emirate', '')}<br/>Phone: {shipping.get('phone', '')}"
    elements.append(Paragraph(customer_info, styles['Normal']))
    elements.append(Spacer(1, 20))
    
    # Items table
    elements.append(Paragraph("Order Items:", section_style))
    items_data = [["#", "Product", "Qty", "Unit Price", "Total"]]
    for idx, item in enumerate(order.get('items', []), 1):
        items_data.append([
            str(idx),
            item.get('product_name', ''),
            str(item.get('quantity', 0)),
            f"AED {item.get('unit_price', 0):.2f}",
            f"AED {item.get('total_price', 0):.2f}"
        ])
    
    items_table = Table(items_data, colWidths=[30, 230, 50, 80, 80])
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0a1628')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#dddddd')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f9f9f9')]),
    ]))
    elements.append(items_table)
    elements.append(Spacer(1, 20))
    
    # Totals
    totals_data = [
        ["Subtotal:", f"AED {order.get('subtotal', 0):.2f}"],
        [f"VAT ({settings.get('vat_percentage', 5)}%):", f"AED {order.get('vat_amount', 0):.2f}"],
        ["Shipping:", f"AED {order.get('shipping_cost', 0):.2f}"],
        ["TOTAL:", f"AED {order.get('total', 0):.2f}"],
    ]
    totals_table = Table(totals_data, colWidths=[380, 100])
    totals_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'RIGHT'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.HexColor('#d4af37')),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#d4af37')),
    ]))
    elements.append(totals_table)
    elements.append(Spacer(1, 30))
    
    # Footer
    footer_style = ParagraphStyle('Footer', parent=styles['Normal'], fontSize=9, textColor=colors.HexColor('#888888'), alignment=TA_CENTER)
    elements.append(Paragraph("Thank you for your business!", footer_style))
    elements.append(Paragraph(f"{settings.get('company_name', '')} - Your Trusted Partner in Construction & Trading", footer_style))
    
    doc.build(elements)
    return buffer.getvalue()

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user: UserCreate, background_tasks: BackgroundTasks):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if phone exists (if provided)
    if user.phone:
        existing_phone = await db.users.find_one({"phone": user.phone})
        if existing_phone:
            raise HTTPException(status_code=400, detail="Phone number already registered")
    
    user_id = str(uuid.uuid4())
    
    # Generate email OTP
    email_otp = generate_otp()
    otp_expiry = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
    
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "phone": user.phone,
        "role": "customer",
        "addresses": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        # Email verification fields
        "email_verified": False,
        "email_otp": email_otp,
        "email_otp_expiry": otp_expiry.isoformat(),
        "email_otp_attempts": 0,
        "email_otp_locked_until": None,
        "last_email_otp_sent_at": datetime.now(timezone.utc).isoformat(),
        # Phone verification fields (for future)
        "phone_verified": False,
        "phone_otp": None,
        "phone_otp_expiry": None,
        "phone_otp_attempts": 0,
        "phone_otp_locked_until": None,
        "last_phone_otp_sent_at": None
    }
    await db.users.insert_one(user_doc)
    
    # Send OTP email in background
    background_tasks.add_task(send_otp_email, user.email, email_otp, user.name)
    
    token = create_token(user_id)
    # Return user without sensitive OTP data
    safe_user = {k: v for k, v in user_doc.items() if k not in ["password", "_id", "email_otp", "phone_otp"]}
    return {
        "token": token, 
        "user": safe_user,
        "requires_verification": True,
        "message": "Registration successful! Please verify your email."
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user.get("role", "customer"))
    # Return user without sensitive OTP data
    safe_user = {k: v for k, v in user.items() if k not in ["password", "_id", "email_otp", "phone_otp"]}
    return {"token": token, "user": safe_user}

# ==================== GOOGLE OAUTH ROUTES ====================

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"

@api_router.get("/auth/google/login")
async def google_login(request: Request):
    """Initiate Google OAuth login"""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Google OAuth not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to environment.")
    
    # Get the base URL from the request
    base_url = str(request.base_url).rstrip('/')
    redirect_uri = f"{base_url}/api/auth/google/callback"
    
    # Build Google OAuth URL
    scope = "openid email profile"
    auth_url = f"{GOOGLE_AUTH_URL}?client_id={GOOGLE_CLIENT_ID}&redirect_uri={redirect_uri}&response_type=code&scope={scope}&access_type=offline"
    
    return {"auth_url": auth_url}

@api_router.get("/auth/google/callback")
async def google_callback(request: Request, code: str = None, error: str = None):
    """Handle Google OAuth callback"""
    if error:
        logger.error(f"Google OAuth error: {error}")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=google_auth_failed")
    
    if not code:
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=no_code")
    
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=google_not_configured")
    
    try:
        # Get the base URL from the request
        base_url = str(request.base_url).rstrip('/')
        redirect_uri = f"{base_url}/api/auth/google/callback"
        
        # Exchange code for tokens
        async with httpx.AsyncClient() as client:
            token_response = await client.post(GOOGLE_TOKEN_URL, data={
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": redirect_uri
            })
            
            if token_response.status_code != 200:
                logger.error(f"Token exchange failed: {token_response.text}")
                return RedirectResponse(url=f"{FRONTEND_URL}/login?error=token_exchange_failed")
            
            tokens = token_response.json()
            access_token = tokens.get("access_token")
            
            # Get user info
            userinfo_response = await client.get(GOOGLE_USERINFO_URL, headers={
                "Authorization": f"Bearer {access_token}"
            })
            
            if userinfo_response.status_code != 200:
                logger.error(f"Userinfo fetch failed: {userinfo_response.text}")
                return RedirectResponse(url=f"{FRONTEND_URL}/login?error=userinfo_failed")
            
            google_user = userinfo_response.json()
        
        email = google_user.get("email")
        name = google_user.get("name", email.split("@")[0] if email else "User")
        picture = google_user.get("picture", "")
        google_id = google_user.get("id", "")
        
        if not email:
            return RedirectResponse(url=f"{FRONTEND_URL}/login?error=no_email")
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": email})
        
        if existing_user:
            # Update Google info if needed
            if not existing_user.get("google_id"):
                await db.users.update_one(
                    {"id": existing_user["id"]},
                    {"$set": {
                        "google_id": google_id,
                        "profile_picture": picture,
                        "email_verified": True,
                        "auth_provider": "google"
                    }}
                )
            
            token = create_token(existing_user["id"], existing_user.get("role", "customer"))
            return RedirectResponse(url=f"{FRONTEND_URL}/auth/callback?token={token}")
        
        # Create new user
        user_id = str(uuid.uuid4())
        user_doc = {
            "id": user_id,
            "email": email,
            "password": None,
            "name": name,
            "phone": "",
            "role": "customer",
            "addresses": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "email_verified": True,
            "phone_verified": False,
            "google_id": google_id,
            "profile_picture": picture,
            "auth_provider": "google",
            "is_active": True
        }
        await db.users.insert_one(user_doc)
        
        token = create_token(user_id)
        return RedirectResponse(url=f"{FRONTEND_URL}/auth/callback?token={token}")
        
    except Exception as e:
        logger.error(f"Google OAuth callback error: {e}")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=google_auth_failed")

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(require_auth)):
    # Remove sensitive OTP data
    return {k: v for k, v in user.items() if k not in ["email_otp", "phone_otp"]}

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None

@api_router.put("/users/profile")
async def update_profile(profile: ProfileUpdate, user: dict = Depends(require_auth)):
    """Update user profile"""
    update_data = {k: v for k, v in profile.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.users.update_one({"id": user["id"]}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "Profile updated successfully"}

class AddressUpdate(BaseModel):
    addresses: List[Dict[str, Any]]

@api_router.put("/users/addresses")
async def update_addresses(address_data: AddressUpdate, user: dict = Depends(require_auth)):
    """Update user addresses"""
    result = await db.users.update_one(
        {"id": user["id"]}, 
        {"$set": {"addresses": address_data.addresses, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "Addresses updated successfully"}

# ==================== OTP VERIFICATION ROUTES ====================

@api_router.post("/auth/verify-email")
async def verify_email_otp(request: OTPVerifyRequest, user: dict = Depends(require_auth)):
    """Verify email OTP"""
    # Get fresh user data from DB
    db_user = await db.users.find_one({"id": user["id"]})
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if already verified
    if db_user.get("email_verified"):
        return {"message": "Email already verified", "email_verified": True}
    
    # Check if locked
    locked_until = db_user.get("email_otp_locked_until")
    if locked_until:
        locked_time = datetime.fromisoformat(locked_until.replace('Z', '+00:00'))
        if datetime.now(timezone.utc) < locked_time:
            remaining = int((locked_time - datetime.now(timezone.utc)).total_seconds() / 60)
            raise HTTPException(status_code=429, detail=f"Too many attempts. Please try again in {remaining} minutes.")
    
    # Check OTP expiry
    otp_expiry = db_user.get("email_otp_expiry")
    if otp_expiry:
        expiry_time = datetime.fromisoformat(otp_expiry.replace('Z', '+00:00'))
        if datetime.now(timezone.utc) > expiry_time:
            raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")
    
    # Check attempts
    attempts = db_user.get("email_otp_attempts", 0)
    if attempts >= OTP_MAX_ATTEMPTS:
        # Lock the account
        lock_until = datetime.now(timezone.utc) + timedelta(minutes=OTP_LOCK_MINUTES)
        await db.users.update_one(
            {"id": user["id"]},
            {"$set": {"email_otp_locked_until": lock_until.isoformat()}}
        )
        raise HTTPException(status_code=429, detail=f"Too many failed attempts. Account locked for {OTP_LOCK_MINUTES} minutes.")
    
    # Verify OTP
    if request.otp != db_user.get("email_otp"):
        # Increment attempts
        await db.users.update_one(
            {"id": user["id"]},
            {"$inc": {"email_otp_attempts": 1}}
        )
        remaining_attempts = OTP_MAX_ATTEMPTS - attempts - 1
        raise HTTPException(status_code=400, detail=f"Invalid OTP. {remaining_attempts} attempts remaining.")
    
    # Success - update user
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {
            "email_verified": True,
            "email_otp": None,
            "email_otp_expiry": None,
            "email_otp_attempts": 0,
            "email_otp_locked_until": None
        }}
    )
    
    return {"message": "Email verified successfully!", "email_verified": True}

@api_router.post("/auth/resend-email-otp")
async def resend_email_otp(user: dict = Depends(require_auth), background_tasks: BackgroundTasks = None):
    """Resend email verification OTP"""
    # Get fresh user data from DB
    db_user = await db.users.find_one({"id": user["id"]})
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if already verified
    if db_user.get("email_verified"):
        raise HTTPException(status_code=400, detail="Email is already verified")
    
    # Check cooldown
    last_sent = db_user.get("last_email_otp_sent_at")
    if last_sent:
        last_sent_time = datetime.fromisoformat(last_sent.replace('Z', '+00:00'))
        cooldown_end = last_sent_time + timedelta(seconds=OTP_RESEND_COOLDOWN_SECONDS)
        if datetime.now(timezone.utc) < cooldown_end:
            remaining = int((cooldown_end - datetime.now(timezone.utc)).total_seconds())
            raise HTTPException(status_code=429, detail=f"Please wait {remaining} seconds before requesting a new OTP.")
    
    # Generate new OTP
    new_otp = generate_otp()
    new_expiry = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
    
    # Update user
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {
            "email_otp": new_otp,
            "email_otp_expiry": new_expiry.isoformat(),
            "email_otp_attempts": 0,
            "email_otp_locked_until": None,
            "last_email_otp_sent_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Send OTP email
    if background_tasks:
        background_tasks.add_task(send_otp_email, db_user["email"], new_otp, db_user.get("name", "User"))
    else:
        await send_otp_email(db_user["email"], new_otp, db_user.get("name", "User"))
    
    return {"message": "OTP sent successfully! Please check your email."}

@api_router.get("/auth/verification-status")
async def get_verification_status(user: dict = Depends(require_auth)):
    """Get user's verification status"""
    db_user = await db.users.find_one({"id": user["id"]}, {"_id": 0, "password": 0, "email_otp": 0, "phone_otp": 0})
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "email_verified": db_user.get("email_verified", False),
        "phone_verified": db_user.get("phone_verified", False),
        "can_checkout": db_user.get("email_verified", False)  # Email must be verified to checkout
    }

@api_router.post("/auth/admin/create")
async def create_admin(user: UserCreate, admin: dict = Depends(require_admin)):
    """Create admin user (super admin only)"""
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "phone": user.phone,
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    return {"message": "Admin created", "user_id": user_id}

# ==================== FILE UPLOAD ROUTES ====================

UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

@api_router.post("/upload/image")
async def upload_image(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    """Upload an image file and return the URL"""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type. Allowed: JPEG, PNG, WebP, GIF")
    
    # Validate file size (max 5MB)
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 5MB")
    
    # Generate unique filename
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = UPLOAD_DIR / filename
    
    # Save file
    with open(filepath, "wb") as f:
        f.write(contents)
    
    # Return relative URL (will be served by the API)
    image_url = f"/api/uploads/{filename}"
    return {"url": image_url, "filename": filename}

@api_router.post("/upload/images")
async def upload_multiple_images(files: List[UploadFile] = File(...), admin: dict = Depends(require_admin)):
    """Upload multiple image files"""
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 files allowed per upload")
    
    urls = []
    for file in files:
        # Validate file type
        if file.content_type not in ["image/jpeg", "image/png", "image/webp", "image/gif"]:
            continue
        
        contents = await file.read()
        if len(contents) > 5 * 1024 * 1024:
            continue
        
        ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
        filename = f"{uuid.uuid4()}.{ext}"
        filepath = UPLOAD_DIR / filename
        
        with open(filepath, "wb") as f:
            f.write(contents)
        
        urls.append(f"/api/uploads/{filename}")
    
    return {"urls": urls, "count": len(urls)}

# Serve uploaded files
from fastapi.responses import FileResponse

@api_router.get("/uploads/{filename}")
async def get_uploaded_file(filename: str):
    """Serve uploaded files"""
    filepath = UPLOAD_DIR / filename
    if not filepath.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(filepath)

# ==================== CATEGORY ROUTES ====================

@api_router.get("/categories")
async def get_categories():
    categories = await db.categories.find({"is_active": True}, {"_id": 0}).to_list(100)
    return categories

@api_router.get("/categories/all")
async def get_all_categories(admin: dict = Depends(require_admin)):
    categories = await db.categories.find({}, {"_id": 0}).to_list(100)
    return categories

@api_router.get("/categories/{category_id}")
async def get_category(category_id: str):
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@api_router.post("/categories")
async def create_category(category: CategoryCreate, admin: dict = Depends(require_admin)):
    category_id = str(uuid.uuid4())
    category_doc = {
        "id": category_id,
        **category.model_dump(),
        "product_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.categories.insert_one(category_doc)
    return {"id": category_id, "message": "Category created"}

@api_router.put("/categories/{category_id}")
async def update_category(category_id: str, category: CategoryCreate, admin: dict = Depends(require_admin)):
    result = await db.categories.update_one({"id": category_id}, {"$set": category.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category updated"}

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, admin: dict = Depends(require_admin)):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted"}

# ==================== PRODUCT ROUTES ====================

@api_router.get("/products")
async def get_products(
    category_id: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    brand: Optional[str] = None,
    featured: Optional[bool] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    page: int = 1,
    limit: int = 20
):
    query = {"is_active": True}
    
    if category_id:
        query["category_id"] = category_id
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"sku": {"$regex": search, "$options": "i"}}
        ]
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("price", {})["$lte"] = max_price
    if brand:
        query["brand"] = brand
    if featured:
        query["is_featured"] = True
    
    sort_dir = -1 if sort_order == "desc" else 1
    skip = (page - 1) * limit
    
    total = await db.products.count_documents(query)
    products = await db.products.find(query, {"_id": 0}).sort(sort_by, sort_dir).skip(skip).limit(limit).to_list(limit)
    
    return {
        "products": products,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@api_router.get("/products/all")
async def get_all_products(admin: dict = Depends(require_admin), page: int = 1, limit: int = 50):
    skip = (page - 1) * limit
    total = await db.products.count_documents({})
    products = await db.products.find({}, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    return {"products": products, "total": total, "page": page, "pages": (total + limit - 1) // limit}

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/products")
async def create_product(product: ProductCreate, admin: dict = Depends(require_admin)):
    # Check SKU uniqueness
    existing = await db.products.find_one({"sku": product.sku})
    if existing:
        raise HTTPException(status_code=400, detail="SKU already exists")
    
    product_id = str(uuid.uuid4())
    product_doc = {
        "id": product_id,
        **product.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(product_doc)
    
    # Update category product count
    await db.categories.update_one({"id": product.category_id}, {"$inc": {"product_count": 1}})
    
    return {"id": product_id, "message": "Product created"}

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, product: ProductUpdate, admin: dict = Depends(require_admin)):
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product updated"}

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    await db.products.delete_one({"id": product_id})
    await db.categories.update_one({"id": product["category_id"]}, {"$inc": {"product_count": -1}})
    
    return {"message": "Product deleted"}

# ==================== PRODUCT ENQUIRY ====================

class ProductEnquiry(BaseModel):
    product_id: str
    customer_name: str
    customer_email: str
    customer_phone: str
    message: Optional[str] = None
    quantity: int = 1

@api_router.post("/enquiry")
async def submit_product_enquiry(enquiry: ProductEnquiry):
    """Submit a product enquiry when payment is disabled"""
    product = await db.products.find_one({"id": enquiry.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    settings = await get_settings()
    
    # Create enquiry record
    enquiry_doc = {
        "id": str(uuid.uuid4()),
        "product_id": enquiry.product_id,
        "product_name": product.get("name"),
        "product_sku": product.get("sku"),
        "product_price": product.get("offer_price") or product.get("price"),
        "quantity": enquiry.quantity,
        "customer_name": enquiry.customer_name,
        "customer_email": enquiry.customer_email,
        "customer_phone": enquiry.customer_phone,
        "message": enquiry.message,
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.enquiries.insert_one(enquiry_doc)
    
    # Send email to admin
    admin_email = settings.get("admin_notification_email") or ADMIN_EMAIL
    if SENDGRID_API_KEY and admin_email:
        try:
            html_content = f"""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2a4a70 100%); padding: 20px; text-align: center;">
                    <h1 style="color: #d4af37; margin: 0;">New Product Enquiry</h1>
                </div>
                <div style="padding: 20px;">
                    <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
                        <strong style="color: #856404;">Action Required</strong>
                        <p style="color: #856404; margin: 5px 0 0;">A customer has submitted an enquiry for a product. Please contact them to complete the order.</p>
                    </div>
                    
                    <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Product Details</h3>
                    <table style="width: 100%; margin-bottom: 20px;">
                        <tr><td><strong>Product:</strong></td><td>{product.get('name')}</td></tr>
                        <tr><td><strong>SKU:</strong></td><td>{product.get('sku')}</td></tr>
                        <tr><td><strong>Price:</strong></td><td>AED {product.get('offer_price') or product.get('price')}</td></tr>
                        <tr><td><strong>Quantity:</strong></td><td>{enquiry.quantity}</td></tr>
                    </table>
                    
                    <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Customer Details</h3>
                    <table style="width: 100%; margin-bottom: 20px;">
                        <tr><td><strong>Name:</strong></td><td>{enquiry.customer_name}</td></tr>
                        <tr><td><strong>Email:</strong></td><td>{enquiry.customer_email}</td></tr>
                        <tr><td><strong>Phone:</strong></td><td>{enquiry.customer_phone}</td></tr>
                        <tr><td><strong>Message:</strong></td><td>{enquiry.message or 'No message'}</td></tr>
                    </table>
                </div>
            </body>
            </html>
            """
            
            message = Mail(
                from_email=FROM_EMAIL,
                to_emails=admin_email,
                subject=f"Product Enquiry: {product.get('name')} - {enquiry.customer_name}",
                html_content=html_content
            )
            sg = SendGridAPIClient(SENDGRID_API_KEY)
            sg.send(message)
        except Exception as e:
            logger.error(f"Failed to send enquiry email: {e}")
    
    return {"message": "Enquiry submitted successfully", "enquiry_id": enquiry_doc["id"]}

@api_router.get("/enquiries")
async def get_enquiries(admin: dict = Depends(require_admin), status: Optional[str] = None):
    """Get all product enquiries (admin only)"""
    query = {}
    if status:
        query["status"] = status
    
    enquiries = await db.enquiries.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return {"enquiries": enquiries}

@api_router.put("/enquiries/{enquiry_id}")
async def update_enquiry_status(enquiry_id: str, status: str, admin: dict = Depends(require_admin)):
    """Update enquiry status"""
    result = await db.enquiries.update_one({"id": enquiry_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"message": "Enquiry updated"}

# ==================== CART ENQUIRY (Checkout as Enquiry) ====================

class CartEnquiryItem(BaseModel):
    product_id: str
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    quantity: int
    unit_price: Optional[float] = None
    total_price: Optional[float] = None

class CartEnquiryCustomer(BaseModel):
    name: str
    email: str
    phone: str

class CartEnquiryAddress(BaseModel):
    address_line1: str
    city: str
    emirate: str

class CartEnquiryRequest(BaseModel):
    items: List[CartEnquiryItem]
    customer: CartEnquiryCustomer
    shipping_address: CartEnquiryAddress
    subtotal: float
    vat: float
    shipping: float
    total: float
    notes: Optional[str] = None

@api_router.post("/cart-enquiry")
async def submit_cart_enquiry(enquiry: CartEnquiryRequest, user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    """Submit entire cart as an enquiry when payment is disabled"""
    settings = await get_settings()
    
    # Create cart enquiry record
    enquiry_id = str(uuid.uuid4())
    enquiry_number = f"ENQ-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    
    enquiry_doc = {
        "id": enquiry_id,
        "enquiry_number": enquiry_number,
        "type": "cart_enquiry",
        "user_id": user["id"] if user else None,
        "items": [item.model_dump() for item in enquiry.items],
        "customer": enquiry.customer.model_dump(),
        "shipping_address": enquiry.shipping_address.model_dump(),
        "subtotal": enquiry.subtotal,
        "vat": enquiry.vat,
        "shipping": enquiry.shipping,
        "total": enquiry.total,
        "notes": enquiry.notes,
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.cart_enquiries.insert_one(enquiry_doc)
    
    # Clear the user's cart after submitting enquiry
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    if query.get("user_id") or query.get("session_id"):
        await db.carts.delete_one(query)
    
    # Send email to admin
    admin_email = settings.get("admin_notification_email") or ADMIN_EMAIL
    if SENDGRID_API_KEY and admin_email:
        try:
            items_html = ""
            for item in enquiry.items:
                items_html += f"""
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;">{item.product_name or 'Product'}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item.quantity}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">AED {item.unit_price or 0:.2f}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">AED {item.total_price or 0:.2f}</td>
                </tr>
                """
            
            html_content = f"""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2a4a70 100%); padding: 20px; text-align: center;">
                    <h1 style="color: #d4af37; margin: 0;">New Cart Enquiry</h1>
                    <p style="color: #fff; margin: 5px 0;">Enquiry #{enquiry_number}</p>
                </div>
                <div style="padding: 20px;">
                    <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
                        <strong style="color: #856404;">Action Required</strong>
                        <p style="color: #856404; margin: 5px 0 0;">A customer has submitted a cart enquiry. Please contact them to complete the order and arrange payment.</p>
                    </div>
                    
                    <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Customer Details</h3>
                    <table style="width: 100%; margin-bottom: 20px;">
                        <tr><td><strong>Name:</strong></td><td>{enquiry.customer.name}</td></tr>
                        <tr><td><strong>Email:</strong></td><td>{enquiry.customer.email}</td></tr>
                        <tr><td><strong>Phone:</strong></td><td>{enquiry.customer.phone}</td></tr>
                    </table>
                    
                    <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Delivery Address</h3>
                    <p>{enquiry.shipping_address.address_line1}<br>{enquiry.shipping_address.city}, {enquiry.shipping_address.emirate}</p>
                    
                    <h3 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 5px;">Order Items</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f5f5f5;">
                                <th style="padding: 10px; text-align: left;">Product</th>
                                <th style="padding: 10px; text-align: center;">Qty</th>
                                <th style="padding: 10px; text-align: right;">Price</th>
                                <th style="padding: 10px; text-align: right;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                    </table>
                    
                    <div style="margin-top: 20px; text-align: right;">
                        <p><strong>Subtotal:</strong> AED {enquiry.subtotal:.2f}</p>
                        <p><strong>VAT:</strong> AED {enquiry.vat:.2f}</p>
                        <p><strong>Shipping:</strong> AED {enquiry.shipping:.2f}</p>
                        <p style="font-size: 18px; color: #d4af37;"><strong>Total:</strong> AED {enquiry.total:.2f}</p>
                    </div>
                    
                    {f'<h3 style="color: #1e3a5f;">Notes</h3><p>{enquiry.notes}</p>' if enquiry.notes else ''}
                </div>
                
                <div style="background: #1e3a5f; padding: 20px; text-align: center; color: #fff;">
                    <p style="margin: 0;">Please contact the customer to confirm and process this enquiry.</p>
                </div>
            </body>
            </html>
            """
            
            message = Mail(
                from_email=SENDER_EMAIL,
                to_emails=admin_email,
                subject=f"Cart Enquiry #{enquiry_number} - {enquiry.customer.name}",
                html_content=html_content
            )
            sg = SendGridAPIClient(SENDGRID_API_KEY)
            sg.send(message)
        except Exception as e:
            logger.error(f"Failed to send cart enquiry email: {e}")
    
    return {"message": "Enquiry submitted successfully", "enquiry_id": enquiry_id, "enquiry_number": enquiry_number}

@api_router.get("/cart-enquiries")
async def get_cart_enquiries(admin: dict = Depends(require_admin), status: Optional[str] = None):
    """Get all cart enquiries (admin only)"""
    query = {}
    if status:
        query["status"] = status
    
    enquiries = await db.cart_enquiries.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return {"enquiries": enquiries}

@api_router.put("/cart-enquiries/{enquiry_id}")
async def update_cart_enquiry_status(enquiry_id: str, status: str, admin: dict = Depends(require_admin)):
    """Update cart enquiry status"""
    result = await db.cart_enquiries.update_one({"id": enquiry_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cart enquiry not found")
    return {"message": "Cart enquiry updated"}

# ==================== CART ROUTES ====================

@api_router.get("/cart")
async def get_cart(user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    if not query.get("user_id") and not query.get("session_id"):
        return {"items": [], "subtotal": 0, "vat": 0, "shipping": 0, "total": 0}
    
    cart = await db.carts.find_one(query, {"_id": 0})
    if not cart:
        return {"items": [], "subtotal": 0, "vat": 0, "shipping": 0, "total": 0}
    
    # Enrich with product details
    settings = await get_settings()
    enriched_items = []
    subtotal = 0
    
    for item in cart.get("items", []):
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            price = product.get("offer_price") or product.get("price", 0)
            item_total = price * item["quantity"]
            enriched_items.append({
                **item,
                "product": product,
                "unit_price": price,
                "total_price": item_total
            })
            subtotal += item_total
    
    vat = subtotal * (settings.get("vat_percentage", 5) / 100)
    shipping = 0 if subtotal >= settings.get("free_shipping_threshold", 500) else settings.get("flat_shipping_rate", 25)
    
    return {
        "items": enriched_items,
        "subtotal": round(subtotal, 2),
        "vat": round(vat, 2),
        "shipping": round(shipping, 2),
        "total": round(subtotal + vat + shipping, 2)
    }

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    # Validate product
    product = await db.products.find_one({"id": item.product_id, "is_active": True})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.get("stock", 0) < item.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    query = {"user_id": user["id"]} if user else {"session_id": session_id or str(uuid.uuid4())}
    cart = await db.carts.find_one(query)
    
    if cart:
        # Check if product already in cart
        existing_item = next((i for i in cart.get("items", []) if i["product_id"] == item.product_id), None)
        if existing_item:
            await db.carts.update_one(
                {**query, "items.product_id": item.product_id},
                {"$inc": {"items.$.quantity": item.quantity}}
            )
        else:
            await db.carts.update_one(query, {"$push": {"items": item.model_dump()}})
    else:
        cart_doc = {
            **query,
            "items": [item.model_dump()],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.carts.insert_one(cart_doc)
    
    return {"message": "Added to cart", "session_id": query.get("session_id")}

@api_router.put("/cart/update")
async def update_cart_item(item: CartItem, user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    
    if item.quantity <= 0:
        await db.carts.update_one(query, {"$pull": {"items": {"product_id": item.product_id}}})
    else:
        await db.carts.update_one(
            {**query, "items.product_id": item.product_id},
            {"$set": {"items.$.quantity": item.quantity}}
        )
    
    return {"message": "Cart updated"}

@api_router.delete("/cart/remove/{product_id}")
async def remove_from_cart(product_id: str, user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    await db.carts.update_one(query, {"$pull": {"items": {"product_id": product_id}}})
    return {"message": "Item removed"}

@api_router.delete("/cart/clear")
async def clear_cart(user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    await db.carts.delete_one(query)
    return {"message": "Cart cleared"}

# ==================== ORDER ROUTES ====================

@api_router.post("/orders")
async def create_order(order: OrderCreate, background_tasks: BackgroundTasks, user: dict = Depends(get_current_user), session_id: Optional[str] = None):
    settings = await get_settings()
    
    # Validate items and calculate totals
    items_data = []
    subtotal = 0
    
    for item in order.items:
        product = await db.products.find_one({"id": item.product_id, "is_active": True})
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {item.product_id} not found")
        if product.get("stock", 0) < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product['name']}")
        
        price = product.get("offer_price") or product.get("price", 0)
        item_total = price * item.quantity
        items_data.append({
            "product_id": item.product_id,
            "product_name": product["name"],
            "sku": product["sku"],
            "quantity": item.quantity,
            "unit_price": price,
            "total_price": item_total,
            "image": product.get("images", [""])[0] if product.get("images") else ""
        })
        subtotal += item_total
    
    vat_amount = subtotal * (settings.get("vat_percentage", 5) / 100)
    shipping_cost = 0 if subtotal >= settings.get("free_shipping_threshold", 500) else settings.get("flat_shipping_rate", 25)
    total = subtotal + vat_amount + shipping_cost
    
    order_id = str(uuid.uuid4())
    order_number = generate_order_number()
    invoice_number = generate_invoice_number()
    
    order_doc = {
        "id": order_id,
        "order_number": order_number,
        "invoice_number": invoice_number,
        "user_id": user["id"] if user else None,
        "customer_email": user["email"] if user else order.shipping_address.full_name,
        "items": items_data,
        "shipping_address": order.shipping_address.model_dump(),
        "billing_address": order.billing_address.model_dump() if order.billing_address else order.shipping_address.model_dump(),
        "payment_method": order.payment_method,
        "subtotal": round(subtotal, 2),
        "vat_amount": round(vat_amount, 2),
        "vat_percentage": settings.get("vat_percentage", 5),
        "shipping_cost": round(shipping_cost, 2),
        "total": round(total, 2),
        "status": "pending",
        "payment_status": "pending",
        "notes": order.notes,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.orders.insert_one(order_doc)
    
    # Update stock
    for item in order.items:
        await db.products.update_one({"id": item.product_id}, {"$inc": {"stock": -item.quantity}})
    
    # Clear cart
    query = {"user_id": user["id"]} if user else {"session_id": session_id}
    if query.get("user_id") or query.get("session_id"):
        await db.carts.delete_one(query)
    
    # Handle payment
    if order.payment_method == "cod" or not settings.get("payment_enabled", True):
        order_doc["status"] = "confirmed"
        order_doc["payment_status"] = "cod" if order.payment_method == "cod" else "pending"
        await db.orders.update_one({"id": order_id}, {"$set": {"status": order_doc["status"], "payment_status": order_doc["payment_status"]}})
        
        # Send email notification
        background_tasks.add_task(send_order_email, order_doc, to_admin=True)
        if user:
            background_tasks.add_task(send_order_email, order_doc, to_admin=False)
    
    return {
        "order_id": order_id,
        "order_number": order_number,
        "total": round(total, 2),
        "requires_payment": order.payment_method == "card" and settings.get("payment_enabled", True)
    }

@api_router.get("/orders")
async def get_orders(user: dict = Depends(require_auth), page: int = 1, limit: int = 20):
    skip = (page - 1) * limit
    query = {"user_id": user["id"]}
    
    total = await db.orders.count_documents(query)
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    return {"orders": orders, "total": total, "page": page, "pages": (total + limit - 1) // limit}

@api_router.get("/orders/all")
async def get_all_orders(admin: dict = Depends(require_admin), status: Optional[str] = None, page: int = 1, limit: int = 50):
    query = {}
    if status:
        query["status"] = status
    
    skip = (page - 1) * limit
    total = await db.orders.count_documents(query)
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    return {"orders": orders, "total": total, "page": page, "pages": (total + limit - 1) // limit}

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, user: dict = Depends(get_current_user)):
    query = {"id": order_id}
    if user and user.get("role") != "admin":
        query["user_id"] = user["id"]
    
    order = await db.orders.find_one(query, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, admin: dict = Depends(require_admin)):
    valid_statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return {"message": "Order status updated"}

@api_router.get("/orders/{order_id}/invoice")
async def download_invoice(order_id: str, user: dict = Depends(get_current_user)):
    query = {"id": order_id}
    if user and user.get("role") != "admin":
        query["user_id"] = user["id"]
    
    order = await db.orders.find_one(query, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    pdf_bytes = await generate_invoice_pdf(order)
    pdf_base64 = base64.b64encode(pdf_bytes).decode()
    
    return {
        "filename": f"invoice_{order['invoice_number']}.pdf",
        "content": pdf_base64,
        "content_type": "application/pdf"
    }

# ==================== PAYMENT ROUTES ====================

@api_router.post("/checkout/create-session")
async def create_checkout_session(request: CheckoutRequest):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest, CheckoutSessionResponse
    
    settings = await get_settings()
    if not settings.get("payment_enabled", True):
        raise HTTPException(status_code=400, detail="Online payment is disabled")
    
    order = await db.orders.find_one({"id": request.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.get("payment_status") == "paid":
        raise HTTPException(status_code=400, detail="Order already paid")
    
    webhook_url = f"{request.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    success_url = f"{request.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{request.origin_url}/checkout/cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(order["total"]),
        currency="aed",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "order_id": order["id"],
            "order_number": order["order_number"]
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    transaction_doc = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "order_id": order["id"],
        "order_number": order["order_number"],
        "amount": order["total"],
        "currency": "AED",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(transaction_doc)
    
    return {"checkout_url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def check_payment_status(session_id: str, background_tasks: BackgroundTasks):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutStatusResponse
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction and order
    transaction = await db.payment_transactions.find_one({"session_id": session_id})
    if transaction:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": status.payment_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        if status.payment_status == "paid":
            order = await db.orders.find_one({"id": transaction["order_id"]}, {"_id": 0})
            if order and order.get("payment_status") != "paid":
                await db.orders.update_one(
                    {"id": transaction["order_id"]},
                    {"$set": {"payment_status": "paid", "status": "confirmed", "updated_at": datetime.now(timezone.utc).isoformat()}}
                )
                
                # Send confirmation emails
                order["payment_status"] = "paid"
                order["status"] = "confirmed"
                background_tasks.add_task(send_order_email, order, to_admin=True)
                background_tasks.add_task(send_order_email, order, to_admin=False)
    
    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount": status.amount_total,
        "currency": status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request, background_tasks: BackgroundTasks):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            order_id = webhook_response.metadata.get("order_id")
            if order_id:
                order = await db.orders.find_one({"id": order_id}, {"_id": 0})
                if order and order.get("payment_status") != "paid":
                    await db.orders.update_one(
                        {"id": order_id},
                        {"$set": {"payment_status": "paid", "status": "confirmed", "updated_at": datetime.now(timezone.utc).isoformat()}}
                    )
                    
                    order["payment_status"] = "paid"
                    order["status"] = "confirmed"
                    background_tasks.add_task(send_order_email, order, to_admin=True)
        
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error", "message": str(e)}

# ==================== SETTINGS ROUTES ====================

@api_router.get("/settings")
async def get_public_settings():
    settings = await get_settings()
    # Return only public settings
    return {
        "payment_enabled": settings.get("payment_enabled", True),
        "cod_enabled": settings.get("cod_enabled", True),
        "vat_percentage": settings.get("vat_percentage", 5),
        "free_shipping_threshold": settings.get("free_shipping_threshold", 500),
        "company_name": settings.get("company_name", ""),
        "company_phone": settings.get("company_phone", ""),
        "whatsapp_number": settings.get("whatsapp_number", ""),
        "delivery_emirates": settings.get("delivery_emirates", [])
    }

@api_router.get("/settings/admin")
async def get_admin_settings(admin: dict = Depends(require_admin)):
    return await get_settings()

@api_router.put("/settings")
async def update_settings(settings: SettingsUpdate, admin: dict = Depends(require_admin)):
    update_data = {k: v for k, v in settings.model_dump().items() if v is not None}
    await db.settings.update_one({"id": "global"}, {"$set": update_data}, upsert=True)
    return {"message": "Settings updated"}

# ==================== DASHBOARD ROUTES ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(admin: dict = Depends(require_admin)):
    total_products = await db.products.count_documents({})
    active_products = await db.products.count_documents({"is_active": True})
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    total_customers = await db.users.count_documents({"role": "customer"})
    
    # Revenue calculation
    pipeline = [
        {"$match": {"payment_status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]
    revenue_result = await db.orders.aggregate(pipeline).to_list(1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    
    return {
        "total_products": total_products,
        "active_products": active_products,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_customers": total_customers,
        "total_revenue": round(total_revenue, 2)
    }

@api_router.get("/dashboard/recent-orders")
async def get_recent_orders(admin: dict = Depends(require_admin), limit: int = 10):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return orders

# ==================== CUSTOMERS ROUTES ====================

@api_router.get("/customers")
async def get_customers(admin: dict = Depends(require_admin), page: int = 1, limit: int = 50):
    skip = (page - 1) * limit
    total = await db.users.count_documents({"role": "customer"})
    customers = await db.users.find({"role": "customer"}, {"_id": 0, "password": 0, "email_otp": 0, "phone_otp": 0}).skip(skip).limit(limit).to_list(limit)
    return {"customers": customers, "total": total, "page": page, "pages": (total + limit - 1) // limit}

# ==================== ADMIN USER VERIFICATION MANAGEMENT ====================

@api_router.post("/admin/users/{user_id}/verify-email")
async def admin_verify_email(user_id: str, admin: dict = Depends(require_admin)):
    """Admin: Manually verify a user's email"""
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {
            "email_verified": True,
            "email_otp": None,
            "email_otp_expiry": None,
            "email_otp_attempts": 0,
            "email_otp_locked_until": None
        }}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User email verified manually by admin"}

@api_router.post("/admin/users/{user_id}/resend-otp")
async def admin_resend_otp(user_id: str, admin: dict = Depends(require_admin), background_tasks: BackgroundTasks = None):
    """Admin: Resend OTP to a user"""
    db_user = await db.users.find_one({"id": user_id})
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if db_user.get("email_verified"):
        raise HTTPException(status_code=400, detail="User email is already verified")
    
    # Generate new OTP
    new_otp = generate_otp()
    new_expiry = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
    
    # Update user
    await db.users.update_one(
        {"id": user_id},
        {"$set": {
            "email_otp": new_otp,
            "email_otp_expiry": new_expiry.isoformat(),
            "email_otp_attempts": 0,
            "email_otp_locked_until": None,
            "last_email_otp_sent_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Send OTP email
    if background_tasks:
        background_tasks.add_task(send_otp_email, db_user["email"], new_otp, db_user.get("name", "User"))
    else:
        await send_otp_email(db_user["email"], new_otp, db_user.get("name", "User"))
    
    return {"message": f"OTP sent to {db_user['email']}"}

@api_router.post("/admin/users/{user_id}/toggle-status")
async def admin_toggle_user_status(user_id: str, admin: dict = Depends(require_admin)):
    """Admin: Enable/Disable a user account"""
    db_user = await db.users.find_one({"id": user_id})
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    new_status = not db_user.get("is_active", True)
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"is_active": new_status}}
    )
    
    return {"message": f"User {'enabled' if new_status else 'disabled'}", "is_active": new_status}

@api_router.get("/admin/customers")
async def get_admin_customers(admin: dict = Depends(require_admin), page: int = 1, limit: int = 100):
    """Admin: Get all customers with verification status"""
    skip = (page - 1) * limit
    total = await db.users.count_documents({"role": "customer"})
    customers = await db.users.find(
        {"role": "customer"}, 
        {"_id": 0, "password": 0, "email_otp": 0, "phone_otp": 0}
    ).skip(skip).limit(limit).to_list(limit)
    
    # Ensure email_verified field exists for all customers (default to False for older users)
    for customer in customers:
        if "email_verified" not in customer:
            customer["email_verified"] = False
        if "is_active" not in customer:
            customer["is_active"] = True
    
    return {"customers": customers, "total": total, "page": page, "pages": (total + limit - 1) // limit}

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_data():
    """Seed initial data for testing"""
    # Check if already seeded
    existing_admin = await db.users.find_one({"email": "admin@gpgt.ae"})
    if existing_admin:
        return {"message": "Data already seeded"}
    
    # Create admin user
    admin_doc = {
        "id": str(uuid.uuid4()),
        "email": "admin@gpgt.ae",
        "password": hash_password("admin123"),
        "name": "Admin User",
        "phone": "+971 4 456 7890",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "email_verified": True,  # Admin is pre-verified
        "phone_verified": True,
        "is_active": True
    }
    await db.users.insert_one(admin_doc)
    
    # Create categories
    categories = [
        {"id": str(uuid.uuid4()), "name": "Sanitaryware", "name_ar": "أدوات صحية", "icon": "Droplets", "image": "https://images.unsplash.com/photo-1580810734898-5e1753f23337?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Electrical", "name_ar": "كهربائية", "icon": "Zap", "image": "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Lightings", "name_ar": "إضاءة", "icon": "Lightbulb", "image": "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Safety", "name_ar": "السلامة", "icon": "Shield", "image": "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Tools", "name_ar": "أدوات", "icon": "Wrench", "image": "https://images.unsplash.com/photo-1745449563046-f75d0bd28f46?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Plumbing", "name_ar": "سباكة", "icon": "Pipette", "image": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Paints", "name_ar": "دهانات", "icon": "Paintbrush", "image": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400", "product_count": 0, "is_active": True},
        {"id": str(uuid.uuid4()), "name": "Hardware", "name_ar": "أجهزة", "icon": "Hammer", "image": "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400", "product_count": 0, "is_active": True},
    ]
    
    for cat in categories:
        cat["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.categories.insert_many(categories)
    
    # Create sample products
    products = [
        {"name": "Premium Toilet Set", "name_ar": "مجموعة مراحيض فاخرة", "description": "High-quality ceramic toilet set with soft-close seat", "price": 1299.00, "offer_price": 999.00, "category_id": categories[0]["id"], "sku": "SAN-001", "stock": 50, "images": ["https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=400"], "brand": "Grohe", "is_active": True, "is_featured": True},
        {"name": "Electric Wire 2.5mm", "name_ar": "سلك كهربائي 2.5 مم", "description": "High-quality copper wire for electrical installations", "price": 89.00, "category_id": categories[1]["id"], "sku": "ELE-001", "stock": 200, "images": ["https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400"], "brand": "Philips", "is_active": True, "is_featured": False},
        {"name": "LED Panel Light 60W", "name_ar": "لوحة إضاءة LED 60 واط", "description": "Energy-efficient LED panel light for commercial use", "price": 149.00, "offer_price": 119.00, "category_id": categories[2]["id"], "sku": "LIG-001", "stock": 100, "images": ["https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=400"], "brand": "Philips", "is_active": True, "is_featured": True},
        {"name": "Safety Helmet", "name_ar": "خوذة أمان", "description": "Industrial safety helmet with adjustable strap", "price": 45.00, "category_id": categories[3]["id"], "sku": "SAF-001", "stock": 300, "images": ["https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400"], "brand": "3M", "is_active": True, "is_featured": False},
        {"name": "DeWalt Power Drill", "name_ar": "مثقاب ديوالت", "description": "Professional cordless power drill with battery", "price": 599.00, "offer_price": 499.00, "category_id": categories[4]["id"], "sku": "TOO-001", "stock": 75, "images": ["https://images.unsplash.com/photo-1745449563046-f75d0bd28f46?w=400"], "brand": "DeWalt", "is_active": True, "is_featured": True},
        {"name": "PVC Pipe 4 inch", "name_ar": "أنبوب PVC 4 بوصة", "description": "Durable PVC pipe for plumbing installations", "price": 35.00, "category_id": categories[5]["id"], "sku": "PLU-001", "stock": 500, "images": ["https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400"], "brand": "Wavin", "is_active": True, "is_featured": False},
        {"name": "Interior Wall Paint", "name_ar": "طلاء حائط داخلي", "description": "Premium interior wall paint, 20L bucket", "price": 189.00, "category_id": categories[6]["id"], "sku": "PAI-001", "stock": 150, "images": ["https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400"], "brand": "Jotun", "is_active": True, "is_featured": True},
        {"name": "Door Lock Set", "name_ar": "مجموعة قفل الباب", "description": "High-security door lock set with keys", "price": 129.00, "offer_price": 99.00, "category_id": categories[7]["id"], "sku": "HAR-001", "stock": 200, "images": ["https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"], "brand": "Yale", "is_active": True, "is_featured": False},
    ]
    
    for prod in products:
        prod["id"] = str(uuid.uuid4())
        prod["specifications"] = {}
        prod["created_at"] = datetime.now(timezone.utc).isoformat()
        prod["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.products.insert_many(products)
    
    # Update category product counts
    for cat in categories:
        count = await db.products.count_documents({"category_id": cat["id"]})
        await db.categories.update_one({"id": cat["id"]}, {"$set": {"product_count": count}})
    
    return {"message": "Data seeded successfully", "admin_email": "admin@gpgt.ae", "admin_password": "admin123"}

# ==================== MAIN ====================

@api_router.get("/")
async def root():
    return {"message": "GPGT E-Commerce API", "version": "1.0.0"}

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
