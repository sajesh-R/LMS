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
- **Email:** SendGrid (requires API key configuration)

### Key Files
- `/app/backend/server.py` - Main API server
- `/app/frontend/src/App.js` - Main React application
- `/app/frontend/src/pages/Admin.js` - Admin panel components
- `/app/frontend/src/context/AppContext.js` - Global state management

## User Personas

### 1. End Customer
- Contractors, builders, DIY enthusiasts in UAE
- Needs: Browse products, add to cart, checkout (card/COD), track orders

### 2. Admin User
- Store manager/owner
- Needs: Product management, order management, settings control, invoice generation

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
- **Mega Menu Implementation** - Hover-activated dropdown menu with:
  - Left panel: 8 categories with icons (Sanitaryware, Electrical, Lightings, Safety, Tools, Plumbing, Paints, Hardware)
  - Right panel: Category image, title, product count, quick links
  - Quick links: All Products, Budget Friendly, New Arrivals, Best Sellers
  - "Shop All [Category]" CTA button
  - Smooth animation on menu open/close
- Golden borders on navigation (top and bottom)
- Navy/Gold color theme matching reference design

### Integrations
- Stripe Payment (Test Mode) - sk_test_emergent
- SendGrid Email (Requires API key)

## Prioritized Backlog

### P0 (Critical - Next)
- Configure SendGrid API key for email notifications
- Configure Stripe live keys for production

### P1 (High Priority)
- User order history page
- Order tracking with status timeline
- Product image upload functionality
- Inventory alerts for low stock

### P2 (Medium Priority)
- Multi-language support (full Arabic)
- Customer reviews and ratings
- Wishlist functionality
- Related products suggestions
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
