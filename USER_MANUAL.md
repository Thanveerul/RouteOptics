# RouteOptics User Manual

**Version 1.0 - Local Fulfillment Manager**

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Managing Your Fleet](#managing-your-fleet)
3. [Daily Operations](#daily-operations)
4. [Live Monitoring](#live-monitoring)
5. [Driver App Guide](#driver-app-guide)
6. [Troubleshooting](#troubleshooting)

---

## 1. Getting Started

### System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection
- Mobile device for drivers (iOS or Android)

### Logging In

1. Open your web browser
2. Navigate to: `http://your-server:5173`
3. You'll see the RouteOptics dashboard

### Dashboard Overview

The main dashboard shows:
- **📊 Dashboard**: Live fleet monitoring and map view
- **🚚 Vehicles**: Manage your delivery fleet
- **👤 Drivers**: Manage driver accounts

---

## 2. Managing Your Fleet

### Adding a New Vehicle

1. Click **Vehicles** in the navigation menu
2. Click the **+ Add Vehicle** button
3. Fill in the vehicle details:
   - **License Plate**: Vehicle registration number
   - **Volume Capacity**: Maximum cargo volume (m³)
   - **Weight Capacity**: Maximum cargo weight (kg)
   - **Active Status**: Check if vehicle is available
4. Click **Save**

**Example:**
```
License Plate: ABC-1234
Volume Capacity: 15 m³
Weight Capacity: 1000 kg
Active: ✓
```

### Adding a New Driver

1. Click **Drivers** in the navigation menu
2. Click the **+ Add Driver** button
3. Fill in the driver details:
   - **Name**: Driver's full name
   - **Contact**: Phone number or email
   - **Active Status**: Check if driver is available
4. Click **Save**

**Note:** Remember the Driver ID - they'll need it to log into the mobile app.

---

## 3. Daily Operations

### Step 1: Import Orders from Shopify

Orders are automatically synchronized from your Shopify store every day.

**Manual Sync (if needed):**
1. Open terminal/command prompt
2. Navigate to backend folder
3. Run: `npm run test:shopify`

This will:
- Pull all orders tagged "local-delivery"
- Convert addresses to GPS coordinates
- Create shipment records

### Step 2: Run Route Optimization

1. Go to the **Dashboard**
2. Click **Optimize Routes** button (or use API)
3. The system will:
   - Analyze all unassigned shipments
   - Calculate optimal delivery routes
   - Assign shipments to vehicles
   - Generate loading manifests

**What the optimizer does:**
- ✅ Minimizes total driving distance
- ✅ Respects vehicle capacity (volume & weight)
- ✅ Creates LIFO loading order (Last In, First Out)
- ✅ Assigns shipments to nearest available vehicle

### Step 3: Review Optimized Routes

After optimization:

1. View the **Routes** list
2. Click on a route to see details:
   - Total distance
   - Number of stops
   - Vehicle assignment
   - Delivery sequence

3. Click **View Manifest** to see loading order

**Loading Manifest Example:**
```
LOADING ORDER (Load in this sequence):
1. Load Shipment #5 (Last delivery)
2. Load Shipment #3
3. Load Shipment #1 (First delivery)

DELIVERY SEQUENCE:
1. Deliver Shipment #1 (Top of truck)
2. Deliver Shipment #3
3. Deliver Shipment #5 (Bottom of truck)
```

### Step 4: Print Loading Manifests

1. Open the route manifest
2. Use browser's Print function (Ctrl+P / Cmd+P)
3. Give printed manifest to driver

---

## 4. Live Monitoring

### Viewing Live Truck Positions

The dashboard map shows:
- 🔴 **Red Marker**: Warehouse depot
- 🔵 **Blue Markers**: Live truck positions
- **Numbered Markers**: Delivery stops (in sequence)
- **Blue Lines**: Planned route paths

**Auto-Refresh:** Truck positions update every 30 seconds automatically.

### Monitoring Delivery Progress

The **Fleet Status** table shows:
- Route number
- Vehicle ID
- Progress (e.g., "3/5 stops completed")
- Total distance
- Current status

**Status Indicators:**
- 🟢 **Active**: Route in progress
- 🔵 **Planned**: Route assigned but not started
- ⚪ **Complete**: All deliveries finished
- 🟠 **Delayed**: Behind schedule

### Manual Order Assignment

If you need to manually assign an unassigned order:

1. Look at the **Unassigned Orders** sidebar
2. Click **Assign to Route** on an order
3. Select the target route from dropdown
4. Click **Assign**

The order will be added to the selected route.

---

## 5. Driver App Guide

### Driver Login

1. Open the RouteOptics Driver app
2. Enter your Driver ID (provided by dispatcher)
3. Tap **Login**

### Viewing Daily Route

After login, you'll see:
- List of deliveries in **loading order**
- Customer addresses
- Package details (weight, volume)
- Delivery sequence numbers

**Important:** Load packages in the order shown!

### Starting Your Route

1. Tap **Start Route** button
2. This activates GPS tracking
3. Your position will appear on the dispatcher's map

### Updating Delivery Status

For each delivery:

1. Navigate to the customer address
2. Make the delivery
3. Tap the appropriate button:
   - **✅ Delivered**: Successful delivery
   - **⚠️ Attempted**: Customer not available

**What happens:**
- Status updates in real-time
- Shopify order is marked as fulfilled
- Dispatcher sees progress on dashboard

### Completing Your Route

When all deliveries are done:
- GPS tracking stops automatically
- Route marked as complete
- You can log out

---

## 6. Troubleshooting

### Orders Not Appearing

**Problem:** Shopify orders not showing up

**Solution:**
1. Check order has "local-delivery" tag in Shopify
2. Verify order status is "paid"
3. Run manual sync: `npm run test:shopify`

### Route Optimization Failed

**Problem:** "No routes generated" error

**Solution:**
1. Check you have active vehicles
2. Verify vehicles have capacity set
3. Ensure shipments have GPS coordinates
4. Check shipments are marked as "pending"

### Truck Not Showing on Map

**Problem:** Driver's truck not visible on dashboard

**Solution:**
1. Verify driver tapped "Start Route" in app
2. Check driver granted location permissions
3. Ensure driver has internet connection
4. Refresh dashboard page

### GPS Tracking Not Working

**Problem:** Location not updating

**Solution:**
1. Check driver app has location permissions
2. Verify "Start Route" was tapped
3. Ensure GPS is enabled on phone
4. Check internet connectivity

### Shopify Status Not Updating

**Problem:** Delivered orders not marked in Shopify

**Solution:**
1. Check Shopify API credentials in `.env`
2. Verify `SHOPIFY_USE_MOCK=false` for production
3. Check backend logs for errors
4. Manually trigger sync if needed

---

## Support

For technical support or questions:
- **Email**: support@routeoptics.com
- **Documentation**: See Technical README
- **API Docs**: See API Documentation

---

## Quick Reference

### Daily Workflow

1. ☑️ Check Shopify orders synced
2. ☑️ Run route optimization
3. ☑️ Print loading manifests
4. ☑️ Assign routes to drivers
5. ☑️ Monitor live progress
6. ☑️ Handle any issues
7. ☑️ Verify all deliveries complete

### Keyboard Shortcuts

- `Ctrl+R` / `Cmd+R`: Refresh dashboard
- `Ctrl+P` / `Cmd+P`: Print manifest

### Important URLs

- **Dashboard**: `http://your-server:5173/dashboard`
- **Vehicles**: `http://your-server:5173/vehicles`
- **Drivers**: `http://your-server:5173/drivers`
- **API**: `http://your-server:5000/api`

---

**End of User Manual**
