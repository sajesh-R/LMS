# GPGT E-Commerce Platform PRD

## Project Overview
**Client:** GPGT (Grand Palace General Trading)
**Market:** UAE Building Materials & General Trading
**Status:** MVP Complete - Jan 2026

## Architecture

### Tech Stack
- **Frontend:** React.js with Tailwind CSS, shadcn/ui components
- **Backend:** FastAPI (Python) with MongoDB
- **Payment:** Stripe (Test Mode) with AED currency
- **Email:** SendGrid for OTP verification emails (requires API key)
- **OTP System:** Email verification with 6-digit OTP

### Key Files
- `/app/backend/server.py` - Main API server with OTP endpoints
- `/app/frontend/src/App.js` - Main React application
- `/app/frontend/src/pages/Admin.js` - Admin panel components (includes AdminCustomers)
- `/app/frontend/src/pages/VerifyAccountPage.js` - OTP verification page
- `/app/frontend/src/context/AppContext.js` - Global state management

## User Personas

### 1. End Customer
- Contractors, builders, DIY enthusiasts in UAE
- Needs: Browse products, add to cart, checkout (card/COD), track orders
- **Must verify email before placing orders**

### 2. Admin User
- Store manager/owner
- Needs: Product management, order management, settings control, invoice generation
- **Can manually verify users and resend OTPs**

### 3. Guest User
- Unregistered visitor
- Needs: Browse, add to cart, checkout without registration

## Core Requirements (Static)

### E-Commerce Features
- [x] Product catalog with categories
- [x] Product search and filtering
- [x] Shopping cart (guest & authenticated)
- [x] Checkout with Stripe & COD
- [x] 5% UAE VAT calculation
- [x] 7 Emirates delivery zones
- [x] Guest checkout support
- [x] Order confirmation & tracking
- [x] Invoice PDF generation
- [x] WhatsApp order support button

### Email OTP Verification System (Feb 2026)
- [x] User model with email_verified, email_otp, email_otp_expiry, email_otp_attempts fields
- [x] 6-digit OTP generation on registration
- [x] Verify Account page with OTP input boxes
- [x] 5-minute OTP expiry
- [x] 3 maximum attempts before 15-minute lock
- [x] 30-second resend cooldown
- [x] Checkout restriction for unverified users (modal)
- [x] Account page shows verification status with badges
- [x] Admin Customers page with Email Verified column
- [x] Admin can manually verify users (Shield button)
- [x] Admin can resend OTP (Refresh button)
- [x] Firebase email configuration in Admin Settings (optional)

### Admin Panel Features
- [x] Dashboard with stats
- [x] Product CRUD operations
- [x] Category management
- [x] Order management with status flow
- [x] Settings: Payment toggle, VAT, shipping rates
- [x] Company info configuration

### Design Requirements
- [x] Navy (#0a1628) and Gold (#d4af37) color scheme
- [x] Golden lines at top and bottom of navigation menu
- [x] **Mega Menu** - Hover-activated with categories and subcategory links
- [x] Arabic language support
- [x] Mobile-responsive design
- [x] Professional GPGT branding

## What's Been Implemented (Jan 2026)

### Backend APIs
- Authentication (JWT-based)
- Products CRUD
- Categories CRUD
- Cart management
- Orders with status flow
- Invoice PDF generation
- Dashboard statistics
- Settings management
- Stripe checkout integration

### Frontend Pages
- Homepage with hero slider, features, categories
- Products listing with filters
- Product detail page
- Shopping cart
- Checkout page (card & COD)
- Order confirmation
- Login/Register
- Contact page
- Admin Dashboard
- Admin Products Management
- Admin Orders Management
- Admin Categories Management
- Admin Settings

### Design Features (Feb 2026)
- **Color Update** - Changed from dark navy (#0a1628) to slate blue (#1e3a5f) to match reference site
- **Header Redesign** - Three-tier header matching reference:
  - Top bar: Navy with contact info, location, free delivery message
  - Middle: White background with "GRAND PALACE" logo, search bar, Get Quote button
  - Navigation: Navy with "All Categories" mega menu, category dropdowns, "Special Offers" button
- **Mega Menu Implementation** - Hover-activated dropdown menu with:
  - Left panel: Category list with icons and CTA buttons (Explore Tools, Contact Us)
  - Right panel: "Popular Categories" grid with 6 category images
  - Individual category dropdowns with 2-column subcategory lists
- **Navigation Categories**: Sanitaryware, Electrical, Lightings, Safety, Tools, Hardware (replaced Plumbing)
- **Hardware Subcategories**: SS Bolt and Nut, Hinges, Anchor Bolt, Masking Tape, Teflon Tape, Adhesive, Ladder, Platform Trolley, Pallet Trolley, Chain Block, Silicon Gun, Rubber Gasket, Fly Net Screen, Door Lock, Door Handle, Door Closer
- Golden borders on navigation (top and bottom)
- Slate blue/Gold color theme matching reference design

### Admin Features (Feb 2026)
- **Payment Gateway Toggle** - Admin can enable/disable Stripe payments
  - When disabled: Orders emailed to admin notification email for manual processing
  - Visual ENABLED/DISABLED badge in settings
- **Admin Notification Email** - Configurable email for order notifications (default: ajith@lenokinfotech)
- **Image Upload** - Admin can upload product images via:
  - File upload (drag & drop or click)
  - Paste image URL
- **Sign Out Button** - Added to admin panel header for easy logout
- **Editable Product Content** - Admin can edit all product page content:
  - Product Highlights (bullet points)
  - Technical Specifications (key-value pairs)
  - What's in the Box (list items)
  - FAQs (Question & Answer format)
  - Organized in tabs: Basic Info | Images | Content | SEO
- **Product Enquiries** - New enquiry system when payments disabled:
  - API endpoint: `/api/enquiry` (single product)
  - API endpoint: `/api/cart-enquiry` (full cart)
  - Admin can view and manage enquiries
  - Email notifications sent to admin
- **Cart-to-Enquiry Flow** (Feb 2026):
  - When COD & online payments both disabled, checkout shows "Submit Enquiry" instead of "Place Order"
  - Users fill in contact & shipping details, submit entire cart as enquiry
  - Enquiry saved to `cart_enquiries` collection with unique reference number
  - Admin receives detailed email with all cart items, customer info, totals
  - Enquiry confirmation page shows reference number and "What Happens Next" steps
- **Enhanced Product Detail Page** with UAE-market features:
  - Infographic-style trust badges with colored icons (blue, green, gold, purple)
  - Product highlights in 2-column card layout
  - Tabbed content (Description, Specifications, Delivery)
  - "Send Product Enquiry" button when both COD and online payment disabled
  - Uses admin-defined content or intelligent defaults
- **Product Card Hover Icons** - Wishlist (heart), Quick View (eye), Add to Cart always visible on hover
- **Header Icon Visibility** - Profile and cart icons show white-on-gold on hover for better visibility
- **User Account Dashboard** (Feb 2026):
  - Profile section with editable name and phone number
  - Order history with status filter tabs (All, Pending, Confirmed, Processing, Shipped, Delivered)
  - Invoice download for each order (PDF format)
  - Order detail view with items, shipping address, status timeline
  - Admin users see additional "Admin Panel" link in sidebar
  - Sign Out functionality
  - Customer login redirects to account page, admin to admin dashboard

### Integrations
- Stripe Payment (Test Mode) - sk_test_emergent
- SendGrid Email (Requires API key)

## Prioritized Backlog

### P0 (Critical - Completed)
- ✅ Cart-to-enquiry flow when payments disabled
- ✅ Fix checkout page error (missing imports)
- ✅ Fix header icon hover visibility
- ✅ User Account Dashboard with profile management
- ✅ Order history with status filters
- ✅ Invoice download functionality
- ✅ Responsive design optimization (mobile, tablet, desktop)
- ✅ Email OTP verification system
- ✅ Admin Customers page with verification management
- ✅ Firebase email configuration option

### P1 (High Priority - Next)
- Configure SendGrid API key for email notifications
- Configure Stripe live keys for production
- Customer reviews and ratings system
- Inventory alerts for low stock

### P2 (Medium Priority)
- Order tracking with status timeline
- Email notifications for order status changes
- Wishlist functionality
- Related products AI suggestions
- Multi-language support (full Arabic)

### P2 (Medium Priority)
- User order history page
- Multi-language support (full Arabic)
- Wishlist functionality
- Related products AI suggestions
- Advanced reporting/analytics

### Future Considerations
- Mobile app (React Native)
- Multi-vendor marketplace
- Loyalty points program
- Bulk order discounts

## Credentials
- **Admin Login:** admin@gpgt.ae / admin123
- **Admin Email for Orders:** ajith@lenokinfotech

## Notes
- SendGrid email functionality is MOCKED until API key is configured
- Stripe uses test mode keys from environment
