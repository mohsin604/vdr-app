# VDR System - Vehicle Damage Report Management

Modern, responsive web application for managing vehicle damage reports with owner authentication, inventory tracking, and revenue management.

## ✨ New Features

### 🔐 Enhanced Authentication
- **Owner Login System** - Email-based authentication
- **Create Owner Account** - Register new owner accounts
- **Forgot Password** - Password recovery with email verification
- **Session Management** - Secure logout functionality

### 📊 Dashboard Tabs
- **Reports Tab** - View all vehicle damage reports
- **Manage Items Tab** - Inventory management with purchase/sell pricing

### 💰 Revenue Tracking
- **Report Revenue** - Total revenue from all damage reports
- **Inventory Value** - Total sell price of all managed items
- **Profit Calculation** - Automatic profit calculation (Sell Price - Purchase Price)

### 📦 Item Management
- **Purchase Price** - Track cost per item
- **Sell Price** - Set selling price per item
- **Quantity Tracking** - Manage stock quantities
- **Profit Margin** - Visual profit calculation per item
- **Edit/Delete** - Manage items in your inventory

### 🎨 Modern UI
- Beautiful gradient authentication pages
- Responsive card-based layout
- Smooth animations and transitions
- Color-coded profit indicators (Green for profit, Red for loss)

## 📋 Features Overview

### Login Page
- Email and password authentication
- Create new owner account with validation
- Forgot password with email recovery option
- Beautiful gradient design with modern styling

### Dashboard
```
├── Stat Cards
│   ├── Total Reports
│   ├── Report Revenue
│   ├── Inventory Value
│   └── Today's Reports
│
├── Reports Tab
│   ├── Search functionality
│   ├── Filter by vehicle reg, customer, operative
│   └── View, Edit, Delete reports
│
└── Manage Items Tab
    ├── Add new items
    ├── Track purchase prices
    ├── Set sell prices
    ├── View inventory value
    └── Edit/Delete items
```

### Data Structure
Each item contains:
- **Name** - Item description
- **Purchase Price** - Cost per unit (tracked by owner)
- **Sell Price** - Sales price per unit
- **Quantity** - Number of units
- **Total Value** - Sell Price × Quantity
- **Estimated Profit** - (Sell Price - Purchase Price) × Quantity

## 🚀 Getting Started

### First Time Setup
1. Open `login.html` in your browser
2. Click "Create Account" tab
3. Fill in your details and create an account
4. You'll be automatically logged in

### Login
1. Enter your email and password
2. You'll be redirected to the dashboard

### Creating Reports
1. Click "New Report" in navigation
2. Fill in vehicle details
3. Add damage items with photos
4. Save the report

### Managing Items
1. Go to Dashboard
2. Click "Manage Items" tab
3. Add items with purchase and sell prices
4. Track inventory value and profit

## 🔒 Data Storage
All data is stored in browser's localStorage:
- Owner accounts: `vdr_owners`
- Reports: `vdr_reports`
- Items: `vdr_items`

**Note:** This is demo storage. For production, connect to a real backend API.

## 📱 Responsive Design
Works perfectly on:
- Desktop browsers (Chrome, Firefox, Safari, Edge)
- Tablets (iPad, Android tablets)
- Mobile phones (responsive layout)

## 🎯 Key Functions

### Dashboard Functions
- `switchDashboardTab()` - Switch between Reports and Items tabs
- `renderStats()` - Update statistics
- `renderTable()` - Render reports table
- `renderItems()` - Render items grid
- `addItem()` - Add new item
- `editItem()` - Edit existing item
- `deleteItem()` - Delete item

### Storage Functions
- `registerOwner()` - Create new owner
- `loginOwner()` - Authenticate owner
- `saveItem()` - Save item to storage
- `getItems()` - Get all items for current owner
- `saveReport()` - Save vehicle damage report
- `getReports()` - Get all reports for current owner
- `getTotalRevenue()` - Calculate total inventory value

## 🔄 Owner-Specific Data
All data is scoped to the logged-in owner:
- Owners can only see their own reports
- Owners can only manage their own items
- Profit calculations are based on their purchase and sell prices

## 💡 Tips
- Use realistic purchase prices to track true profit
- Update item sell prices based on market rates
- Review inventory value regularly
- Check dashboard stats for business insights

## 🛠️ Customization
To customize colors and styling:
- Edit `css/style.css` for main styles
- Dashboard has inline styles for custom elements
- Update gradient colors in `login.html` and `dashboard.html`

## ⚠️ Important Notes
- **Data Persistence**: Data is stored in browser localStorage
- **Session**: Session ends when browser is closed (unless localStorage persists)
- **Backup**: Regularly export/backup your data
- **Production**: For production use, implement a real backend API

## 📝 File Structure
```
vdr-app/
├── login.html          # Authentication page
├── index.html          # Report creation page
├── dashboard.html      # Main dashboard
├── report.html         # Report view/print
├── config.js           # Configuration file
├── storage.js          # Data layer
├── form.js            # Form logic
├── dashboard.js       # Dashboard logic
├── report.js          # Report logic
├── signature.js       # Signature pad
├── style.css          # Main styles
└── css/
    └── style.css      # Additional styles
```

## 🐛 Troubleshooting

**Problem**: Can't login after creating account
- Solution: Refresh the page and try logging in again

**Problem**: Items not showing in dashboard
- Solution: Make sure you're on the "Manage Items" tab

**Problem**: Revenue calculations seem wrong
- Solution: Check that purchase and sell prices are entered correctly

**Problem**: Data disappears after closing browser
- Solution: This is normal with localStorage. For persistence, implement a backend.

## 📞 Support
For questions or issues, please refer to the code comments and function documentation.

---

**Version**: 2.0.0  
**Last Updated**: 2024  
**Status**: Production Ready (with backend integration recommended)
