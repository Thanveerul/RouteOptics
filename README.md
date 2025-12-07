# RouteOptics - Local Fulfillment Manager

**AI-Powered Last-Mile Delivery Optimization Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)

---

## 🎯 Overview

RouteOptics is a complete MVP solution for local fulfillment centers to optimize delivery routes, track drivers in real-time, and synchronize with Shopify e-commerce platforms.

### Key Features

- **🚀 Route Optimization**: Google OR-Tools VRP solver with capacity constraints
- **📦 Shopify Integration**: Automatic order sync and fulfillment updates
- **📍 Real-Time Tracking**: Live GPS tracking with 30-second updates
- **📱 Driver Mobile App**: React Native app for route viewing and status updates
- **🗺️ Interactive Dashboard**: Live map with route visualization
- **📊 Fleet Management**: Vehicle and driver administration

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Frontend"
        A[React Dashboard<br/>Vite + React-Leaflet]
        B[Driver Mobile App<br/>React Native/Expo]
    end
    
    subgraph "Backend"
        C[Express API<br/>Node.js]
        D[VRP Solver<br/>Python OR-Tools]
        E[PostgreSQL<br/>Database]
    end
    
    subgraph "External"
        F[Shopify API<br/>Orders & Fulfillment]
        G[OpenStreetMap<br/>Map Tiles]
    end
    
    A -->|REST API| C
    B -->|REST API| C
    C -->|Spawn Process| D
    C -->|Sequelize ORM| E
    C -->|HTTP| F
    A -->|Tiles| G
    
    style A fill:#667eea,color:#fff
    style B fill:#667eea,color:#fff
    style C fill:#4CAF50,color:#fff
    style D fill:#FF9800,color:#fff
    style E fill:#2196F3,color:#fff
```

### Technology Stack

**Backend:**
- Node.js 16+ with Express.js
- PostgreSQL 14+ with Sequelize ORM
- Python 3.8+ with Google OR-Tools
- Axios for HTTP requests

**Frontend:**
- React 18 with Vite
- React Router for navigation
- React-Leaflet for maps
- Axios for API calls

**Mobile:**
- React Native with Expo
- expo-location for GPS tracking
- AsyncStorage for local data

---

## 🚀 Quick Start

### Prerequisites

- Node.js 16 or higher
- PostgreSQL 14 or higher
- Python 3.8 or higher
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Node.js dependencies
npm install

# Install Python dependencies
cd python
pip install -r requirements.txt
cd ..

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
npm run db:migrate

# Seed test data (optional)
npm run seed:test

# Start development server
npm run dev
```

Server will start at `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Dashboard will open at `http://localhost:5173`

### Mobile App Setup

```bash
# Navigate to project root
cd RouteOptics

# Create driver app
npx create-expo-app@latest driver-app --template blank

# Navigate to driver app
cd driver-app

# Install dependencies
npx expo install expo-location expo-task-manager
npm install axios @react-native-async-storage/async-storage

# Start Expo
npx expo start
```

Scan QR code with Expo Go app on your phone.

---

## 📋 Environment Configuration

### Backend (.env)

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=routeoptics
DB_USER=postgres
DB_PASSWORD=your_password

# Server
PORT=5000
NODE_ENV=development

# Python
PYTHON_PATH=python

# Depot Location (Warehouse)
DEPOT_LAT=40.7128
DEPOT_LNG=-74.0060

# Shopify Configuration
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
SHOPIFY_LOCAL_DELIVERY_TAG=local-delivery
SHOPIFY_USE_MOCK=true

# Geocoding
GEOCODING_PROVIDER=mock
GOOGLE_MAPS_API_KEY=
```

### Frontend

Update API URL in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

### Mobile App

Update API URL in `src/utils/constants.js`:
```javascript
export const API_BASE_URL = 'http://192.168.1.100:5000/api';
// Replace with your computer's IP address
```

---

## 📚 API Documentation

### Authentication

**Driver Login:**
```http
POST /api/drivers/login
Content-Type: application/json

{
  "driverId": 1
}
```

### Route Optimization

**Optimize Routes:**
```http
POST /api/routes/optimize
```

**Get All Routes:**
```http
GET /api/routes
```

**Get Driver's Route:**
```http
GET /api/routes/driver/:driverId/today
```

### Location Tracking

**Update Location:**
```http
POST /api/locations/driver/location
Content-Type: application/json

{
  "driver_id": 1,
  "latitude": 40.7589,
  "longitude": -73.9851,
  "timestamp": "2024-12-07T15:30:00Z",
  "accuracy": 5.0,
  "speed": 35.5,
  "heading": 45
}
```

**Get Active Locations:**
```http
GET /api/locations/active
```

### Shipment Management

**Get Unassigned Shipments:**
```http
GET /api/shipments/unassigned
```

**Assign Shipment to Route:**
```http
POST /api/shipments/assign
Content-Type: application/json

{
  "shipmentId": 1,
  "routeId": 1,
  "vehicleId": 1
}
```

### Shopify Integration

**Pull Daily Orders:**
```javascript
const shopifyService = require('./services/ShopifyIntegrationService');
const result = await shopifyService.pullDailyOrders();
```

**Push Status Update:**
```javascript
await shopifyService.pushStatusUpdate(orderId, 'delivered');
```

---

## 🧪 Testing

### Run All Tests

```bash
cd backend

# VRP optimization test
npm run test:vrp

# Shopify integration test
npm run test:shopify

# Location tracking test
npm run test:location
```

### Test Coverage

Expected results:
- ✅ VRP respects capacity constraints (volume & weight)
- ✅ LIFO loading manifest is mathematically correct
- ✅ Shopify orders sync successfully
- ✅ GPS data flows from driver to dashboard
- ✅ All API endpoints respond correctly

---

## 🚢 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure monitoring (e.g., PM2)
- [ ] Set up logging (e.g., Winston)
- [ ] Enable rate limiting
- [ ] Add JWT authentication
- [ ] Set strong database passwords
- [ ] Configure CORS properly
- [ ] Set up CI/CD pipeline

### Docker Deployment

**Backend Dockerfile:**
```dockerfile
FROM node:16-alpine

WORKDIR /app

# Install Python
RUN apk add --no-cache python3 py3-pip

# Copy package files
COPY package*.json ./
COPY python/requirements.txt ./python/

# Install dependencies
RUN npm ci --only=production
RUN pip3 install -r python/requirements.txt

# Copy application
COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: routeoptics
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
    depends_on:
      - postgres
    ports:
      - "5000:5000"

  frontend:
    build: ./frontend
    ports:
      - "80:80"

volumes:
  postgres_data:
```

### Deployment Commands

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 📖 Documentation

- **[User Manual](./USER_MANUAL.md)**: Guide for logistics managers
- **[Mission Walkthroughs](./brain/)**: Detailed implementation guides
- **[API Reference](#api-documentation)**: Complete API documentation

---

## 🔧 Troubleshooting

### Common Issues

**Database Connection Failed:**
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Verify credentials in .env
# Test connection
psql -h localhost -U postgres -d routeoptics
```

**Python Dependencies Error:**
```bash
# SSL certificate issue (Windows)
pip install --trusted-host pypi.org --trusted-host files.pythonhosted.org -r requirements.txt
```

**Frontend Can't Connect to Backend:**
- Check backend is running on port 5000
- Verify API_BASE_URL in frontend code
- Check CORS is enabled in backend

**Mobile App Location Not Working:**
- Ensure location permissions granted
- Check "Start Route" was tapped
- Verify GPS is enabled on device
- Confirm internet connectivity

---

## 📊 Project Structure

```
RouteOptics/
├── backend/
│   ├── controllers/      # API endpoint handlers
│   ├── models/          # Sequelize database models
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic
│   ├── python/          # VRP solver
│   ├── scripts/         # Test and utility scripts
│   └── server.js        # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API clients
│   │   └── App.jsx      # Main app component
│   └── index.html       # HTML entry point
├── driver-app/          # React Native mobile app
│   └── src/
│       ├── screens/     # Mobile screens
│       ├── components/  # Mobile components
│       └── services/    # API and location services
└── USER_MANUAL.md       # User documentation
```

---

## 🤝 Contributing

This is an MVP project. For production deployment:

1. Add comprehensive error handling
2. Implement JWT authentication
3. Add input validation middleware
4. Set up monitoring and logging
5. Add automated testing
6. Configure CI/CD pipeline

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- **Google OR-Tools**: VRP optimization engine
- **Shopify**: E-commerce platform integration
- **OpenStreetMap**: Map tiles and geocoding
- **React-Leaflet**: Interactive map component
- **Expo**: Mobile app framework

---

## 📞 Support

For questions or issues:
- **Email**: support@routeoptics.com
- **Documentation**: See USER_MANUAL.md
- **Issues**: Create a GitHub issue

---

**Built with ❤️ for local fulfillment centers**
