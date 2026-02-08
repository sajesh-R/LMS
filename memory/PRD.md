# GPGT E-Commerce Platform - Product Requirements Document

## Project Overview
Grand Palace General Trading (GPGT) - A comprehensive B2B/B2C e-commerce platform with ERP-Lite administrative capabilities for the UAE market.

**Latest Update (Feb 2026)**: Complete Admin Panel redesign with elegant vertical sidebar navigation and ERP-Lite dashboard.

---

## Original Problem Statement
Build a high-conversion e-commerce site with:
- Mega menu navigation
- Cart-to-enquiry flow for lead generation
- User account management
- Email OTP verification
- Responsive design across all devices
- **NEW: ERP-Lite Admin Panel Enhancement** with dashboard KPIs, invoice management, reports, and more

---

## Core Requirements

### 1. Frontend E-Commerce Features ✅
- Product catalog with categories
- Mega menu navigation
- Shopping cart functionality
- Checkout flow (COD/Card payment)
- User registration/login
- User account dashboard
- Email OTP verification for new users

### 2. Admin Panel Features ✅
- Product management (CRUD)
- Category management
- Order management
- Customer management
- Settings management
- User verification controls

### 3. ERP-Lite Enhancement (NEW) ✅
#### Dashboard KPIs
- Total/Pending/Completed/Cancelled Orders
- Total Revenue / Paid / Outstanding Amount
- Total Products / Low Stock Alerts
- Total Customers / New (30 days)
- Monthly Revenue Bar Chart
- Order Status Distribution Pie Chart

#### Invoice Management
- Create invoice from order (auto INV-0001 format)
- Invoice PDF generation with company branding
- Customizable invoice columns
- Email invoice to customer
- Record payments against invoices
- Track payment status (Paid/Partial/Unpaid/Overdue)

#### Reports Module
- Sales Report (Daily/Monthly)
- Invoice Report
- Pending Payments Report
- Top Products Report
- Top Customers Report
- Low Stock Report
- CSV/PDF Export

#### ERP Settings
- Company Info (name, address, phone, email, TRN)
- Company logo upload
- Invoice customization (prefix, columns, footer, terms)
- Payment method settings
- Bank details for wire transfers

#### Customer ERP View
- Customer list with financial stats
- Total orders, purchase value, paid amount
- Outstanding balance tracking
- Filters: High-value customers, Pending payments
- Customer detail modal with order/invoice history

---

## Technical Architecture

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **State Management**: React Context
- **Routing**: React Router v6

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT tokens
- **PDF Generation**: ReportLab
- **Email**: SendGrid API

### Database Collections
- `users` - Customer and admin accounts
- `products` - Product catalog
- `categories` - Product categories
- `orders` - Order records
- `invoices` - Invoice records (NEW)
- `settings` - Global settings
- `carts` - Shopping carts

---

## API Endpoints

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/verify-otp`
- `POST /api/auth/resend-otp`

### ERP Dashboard
- `GET /api/erp/dashboard/kpis`

### Invoice Management
- `GET /api/erp/invoices`
- `POST /api/erp/invoices`
- `GET /api/erp/invoices/{id}`
- `PUT /api/erp/invoices/{id}`
- `GET /api/erp/invoices/{id}/pdf`
- `POST /api/erp/invoices/{id}/record-payment`
- `POST /api/erp/invoices/{id}/send-email`

### Reports
- `POST /api/erp/reports/generate`

### ERP Settings
- `GET /api/erp/settings`
- `PUT /api/erp/settings`

### Customer ERP View
- `GET /api/erp/customers`
- `GET /api/erp/customers/{id}`

### Order Management
- `GET /api/erp/orders`
- `PUT /api/erp/orders/{id}/status`
- `GET /api/erp/orders/{id}/timeline`

---

## What's Been Implemented

### February 2026

#### Admin Panel UI Redesign (Latest)
- **Vertical Sidebar Navigation** - Elegant collapsible sidebar with sections
  - Shop Management: Orders, Products, Categories
  - ERP / Finance: Invoices, Reports, Customers
  - Settings: General, ERP Settings
- **Responsive design** for desktop and mobile
- **User profile** with logout in sidebar footer
- **Clean header** with search and notifications

#### ERP-Lite Admin Enhancement
- **ERP Dashboard** (`/admin`) - Replaced basic admin with KPI-rich dashboard
- **Invoice Management** (`/admin/erp/invoices`) - Full invoice lifecycle
- **Reports Module** (`/admin/erp/reports`) - 6 report types with export
- **ERP Settings** (`/admin/erp/settings`) - Company/invoice/payment config
- **Customer ERP View** (`/admin/erp/customers`) - Customer financial analytics

#### Backend APIs
- All ERP endpoints implemented in `server.py`
- Invoice PDF generation with ReportLab
- Report generation with date range filtering
- CSV export functionality

### Previous Implementations
- Email OTP verification system
- Responsive design optimization
- User account dashboard
- Cart-to-enquiry flow
- Checkout bug fixes

---

## Test Credentials
- **Admin**: `admin@gpgt.ae` / `admin123`
- **Test Customer**: `testcustomer@test.com` / `test123`

---

## Testing Status
- Backend API Tests: 28/28 PASSED
- Frontend UI Tests: 26/26 PASSED
- Invoice PDF Generation: VERIFIED
- Reports Export: VERIFIED

---

## Known Limitations
- Email sending requires SendGrid API key configuration
- Google OAuth integration pending (needs credentials)

---

## Backlog / Future Tasks

### P0 (High Priority)
- Complete Google Social Login integration
- Complete Address Management in user account

### P1 (Medium Priority)
- Refactor App.js to extract page components
- Add admin role-based access control

### P2 (Low Priority)
- SMS OTP verification
- Advanced inventory tracking
- Multi-warehouse support

---

## File Structure
```
/app
├── backend/
│   ├── server.py          # Main FastAPI application with ERP routes
│   ├── models.py          # Pydantic models for ERP
│   ├── erp_routes.py      # (unused - merged into server.py)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.js
│       ├── context/AppContext.js
│       ├── pages/
│       │   ├── ERPDashboard.js      # NEW
│       │   ├── InvoiceManagement.js  # NEW
│       │   ├── ReportsModule.js      # NEW
│       │   ├── ERPSettings.js        # NEW
│       │   ├── CustomerERPView.js    # NEW
│       │   ├── Admin.js
│       │   ├── AccountPage.js
│       │   └── ...
│       └── components/
└── memory/
    └── PRD.md
```

---

## Version History
- v1.0 - Initial e-commerce platform
- v1.1 - Email OTP verification
- v1.2 - Responsive design optimization
- v1.3 - User account dashboard
- **v2.0 - ERP-Lite Admin Enhancement** (Current)
