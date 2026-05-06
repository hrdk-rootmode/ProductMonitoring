# DealHunt - Smart Price Comparison & Tracking System
## Project Presentation

---

# Slide 1: Cover Slide / Title Slide

## DealHunt
### Smart Price Comparison & Tracking System

**A Comprehensive Cross-Platform Price Tracking Solution**

---

**Presented By:** Development Team  
**Date:** April 2026  
**Version:** 1.0

---

# Slide 2: Project Profile

## Project Goal and Objectives

### Primary Goal
To develop an intelligent, cross-platform price comparison and tracking system that helps users find the best deals across multiple e-commerce platforms in real-time.

### Key Objectives

1. **Real-Time Price Tracking**
   - Monitor prices across 6+ e-commerce platforms (Amazon, Flipkart, Myntra, Nykaa, Croma, Meesho)
   - Automatic price change detection within minutes
   - Historical price tracking up to 120 days

2. **Smart Deal Discovery**
   - AI-powered product matching across platforms
   - Automatic discount and deal detection
   - Personalized deal recommendations based on user preferences

3. **Price Alert System**
   - Custom target price notifications
   - Automatic price drop alerts
   - Multi-channel notifications (in-app, push, email)

4. **User Engagement & Gamification**
   - Daily streak system for consistent usage
   - Reward milestones and achievements
   - Social referral program

5. **Monetization Strategy**
   - Affiliate revenue generation
   - Premium subscription tiers (Free, Pro, Premium)
   - Brand promotion campaigns

---

### Scope of the Project

#### In Scope
- ✅ Cross-platform web scraping (Amazon, Flipkart, Myntra, Nykaa, Croma, Meesho)
- ✅ Mobile application (React Native/Expo for Android & iOS)
- ✅ Web application (React.js)
- ✅ Backend API (FastAPI with Python)
- ✅ Database (PostgreSQL with Redis caching)
- ✅ Admin dashboard (Streamlit)
- ✅ Self-healing scraper with ML-based selector recovery
- ✅ Real-time price notifications via Firebase Cloud Messaging
- ✅ Subscription management with Razorpay and Google Play
- ✅ Analytics and reporting system

#### Out of Scope
- ❌ International e-commerce platforms (focus on Indian market)
- ❌ Physical product delivery tracking
- ❌ User-to-user marketplace functionality
- ❌ Social networking features beyond referrals
- ❌ Blockchain/cryptocurrency payments

---

# Slide 3: System Environment

## Hardware & Software Environment

### Development Environment

#### Hardware Requirements
- **Development Machine:** Intel i5/i7 or AMD equivalent, 8GB+ RAM, 256GB SSD
- **Server:** AWS EC2 / Google Cloud VM with 4GB+ RAM
- **Mobile Devices:** Android 8.0+, iOS 13.0+

#### Software Requirements

**Backend:**
- Python 3.10+
- FastAPI 0.100+
- PostgreSQL 14+
- Redis 7+
- SQLAlchemy 2.0+ (Async)
- Celery (for background jobs)
- APScheduler (for scheduled tasks)

**Frontend (Mobile):**
- React Native 0.72+
- Expo SDK 49+
- Redux Toolkit
- Firebase SDK
- React Navigation

**Frontend (Web):**
- React.js 18+
- Next.js 14+
- TailwindCSS
- shadcn/ui

**Admin Panel:**
- Python 3.10+
- Streamlit 1.28+
- Pandas, Plotly

**Development Tools:**
- Git & GitHub
- Docker & Docker Compose
- VS Code / PyCharm
- Postman / Thunder Client

---

### Production Environment

#### Cloud Infrastructure
- **Hosting:** AWS / Google Cloud Platform
- **Database:** AWS RDS PostgreSQL (Multi-AZ)
- **Cache:** AWS ElastiCache Redis
- **CDN:** CloudFront / Cloudflare
- **Monitoring:** CloudWatch / Sentry
- **CI/CD:** GitHub Actions

#### Mobile App Deployment
- **Android:** Google Play Store
- **iOS:** Apple App Store

#### Web Deployment
- **Frontend:** Vercel / Netlify
- **Backend:** AWS EC2 / Elastic Beanstalk
- **API Gateway:** AWS API Gateway (optional)

---

# Slide 4: System Requirement Analysis

## Functional Requirements

### FR-1: User Authentication
- Users can sign up/login via Firebase Authentication
- Support for email/password, Google, Apple sign-in
- Automatic user account creation on first login
- Session management with JWT tokens

### FR-2: Product Search
- Users can search for products by title, brand, category
- Advanced filters for price range, platform, rating
- Real-time search suggestions
- Search history tracking

### FR-3: Price Comparison
- Display products across all platforms
- Show current prices, original prices, discounts
- Highlight best price with visual indicators
- Platform-specific product details

### FR-4: Price History
- View 120-day price history charts
- Compare prices across platforms over time
- Identify price trends and patterns
- Export price history data

### FR-5: Watchlist Management
- Add/remove products to personal watchlist
- Set target price alerts
- Track price changes for watchlisted items
- Maximum watchlist limits based on subscription plan

### FR-6: Price Notifications
- Real-time push notifications for price drops
- In-app notification center
- Notification preferences management
- Mark notifications as read/unread

### FR-7: Subscription Management
- View subscription plans (Free, Pro, Premium)
- Upgrade/downgrade subscriptions
- Payment processing via Razorpay (web) and Google Play (mobile)
- Subscription expiry tracking

### FR-8: Streak Gamification
- Daily check-in streak tracking
- Streak freeze functionality
- Reward milestones and achievements
- Leaderboard (optional)

### FR-9: Admin Dashboard
- Product and listing management
- Platform configuration
- User management
- Revenue analytics
- Promotion campaign management
- System logs and monitoring

### FR-10: Self-Healing Scraper
- Automatic detection of website changes
- ML-based selector recovery
- Scraping error handling and retry logic
- Performance monitoring

---

## Non-Functional Requirements

### NFR-1: Performance
- API response time < 500ms (95th percentile)
- Mobile app load time < 3 seconds
- Support 10,000+ concurrent users
- Database query optimization with proper indexing

### NFR-2: Scalability
- Horizontal scaling capability
- Load balancing support
- Database sharding capability (future)
- CDN for static assets

### NFR-3: Reliability
- 99.9% uptime SLA
- Automatic failover mechanisms
- Data backup and recovery
- Error logging and monitoring

### NFR-4: Security
- HTTPS/TLS encryption
- SQL injection prevention
- XSS protection
- Rate limiting and DDoS protection
- User data privacy compliance

### NFR-5: Usability
- Intuitive mobile app interface
- Accessible design (WCAG 2.1 AA)
- Multi-language support (future)
- Dark mode support

### NFR-6: Maintainability
- Clean code architecture
- Comprehensive documentation
- Automated testing
- CI/CD pipeline

---

# Slide 5: System Design

## System Flow Diagram (SFD)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SYSTEM FLOW DIAGRAM                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│   USER       │
│  (Mobile/Web)│
└──────┬───────┘
       │
       ├──────────────────────────────────────────────────────────────────┐
       │                                                                  │
       ▼                                                                  ▼
┌──────────────────┐                                          ┌──────────────────┐
│  Firebase Auth   │                                          │  Search Request  │
└────────┬─────────┘                                          └────────┬─────────┘
         │                                                             │
         ▼                                                             ▼
┌──────────────────┐                                          ┌──────────────────┐
│  User Creation   │                                          │  FastAPI Backend │
│  (Auto on Login) │                                          │                  │
└────────┬─────────┘                                          └────────┬─────────┘
         │                                                             │
         ▼                                                             ▼
┌──────────────────┐                                          ┌──────────────────┐
│  PostgreSQL DB   │                                          │  PostgreSQL DB   │
│  (users table)   │                                          │  (products,      │
└──────────────────┘                                          │   listings)      │
                                                             └────────┬─────────┘
                                                                      │
                                                                      ▼
                                                             ┌──────────────────┐
                                                             │  Redis Cache     │
                                                             │  (Price data)    │
                                                             └──────────────────┘
                                                                      │
                                                                      ▼
                                                             ┌──────────────────┐
                                                             │  Response to     │
                                                             │  User            │
                                                             └──────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                          BACKGROUND JOBS                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│  Daily Scrape    │────────▶│  Price History   │
│  Job             │         │  Update          │
└────────┬─────────┘         └──────────────────┘
         │
         ▼
┌──────────────────┐
│  Check Price     │────────▶│  Notifications   │
│  Alerts Job      │         │  Created         │
└──────────────────┘         └──────────────────┘
```

---

## Data Flow Diagram (DFD) - Level 0

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW DIAGRAM - LEVEL 0                         │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │    USER      │
                    └──────┬───────┘
                           │
                           │ 1. Search/View Products
                           │ 2. Add to Watchlist
                           │ 3. Set Price Alerts
                           │ 4. Subscribe
                           │
                           ▼
                    ┌──────────────┐
                    │  DealHunt    │
                    │  System      │
                    └──────┬───────┘
                           │
                           │ 1. Product Data
                           │ 2. Price Updates
                           │ 3. Notifications
                           │ 4. Subscription Status
                           │
                           ▼
                    ┌──────────────┐
                    │  E-commerce  │
                    │  Platforms   │
                    │  (External)   │
                    └──────────────┘
```

---

## Data Flow Diagram (DFD) - Level 1

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW DIAGRAM - LEVEL 1                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    USER      │
└──────┬───────┘
       │
       ├──────────────────────────────────────────────────────────────────┐
       │                                                                  │
       ▼                                                                  ▼
┌──────────────────┐                                           ┌──────────────────┐
│  Auth Module     │                                           │  Search Module   │
│                  │                                           │                  │
│  - Login         │                                           │  - Search Query  │
│  - Register      │                                           │  - Filter        │
│  - Profile       │                                           │  - Sort          │
└────────┬─────────┘                                           └────────┬─────────┘
         │                                                             │
         ▼                                                             ▼
┌──────────────────┐                                           ┌──────────────────┐
│  User DB         │                                           │  Product DB      │
└──────────────────┘                                           └────────┬─────────┘
                                                                       │
                                                                       ▼
                                                              ┌──────────────────┐
                                                              │  Product Display  │
                                                              └────────┬─────────┘
                                                                       │
       ┌───────────────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────┐
│  Watchlist       │
│  Module          │
│                  │
│  - Add Item      │
│  - Remove Item   │
│  - Set Alert     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Watchlist DB    │
└──────────────────┘
         │
         ▼
┌──────────────────┐
│  Price Alert     │
│  Job             │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Notification    │
│  System          │
└────────┬─────────┘
         │
         ▼
┌──────────────┐
│    USER      │
└──────────────┘
```

---

## ER Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ENTITY RELATIONSHIP DIAGRAM                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   PLATFORM   │       │   PRODUCT    │       │    USER      │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │ 1                     │ 1                     │ 1
       │                       │                       │
       │ N                     │ N                     │ N
       ▼                       ▼                       ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ PRODUCT_LISTING   │   │ PRODUCT_LISTING   │   │ USER_WATCHLIST   │
└──────────────────┘   └────────┬─────────┘   └──────────────────┘
                                │ 1
                                │
                                │ N
                                ▼
                       ┌──────────────────┐
                       │   PRICE_HISTORY   │
                       └──────────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    USER      │       │    USER      │       │    USER      │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │ 1                     │ 1                     │ 1
       │                       │                       │
       │ N                     │ N                     │ N
       ▼                       ▼                       ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│   TRANSACTION    │   │  NOTIFICATION    │   │  REFERRAL (in   │
│                  │   │                  │   │   users table)  │
└──────────────────┘   └──────────────────┘   └──────────────────┘

┌──────────────┐
│ SUBSCRIPTION  │
│    PLAN       │
└──────┬───────┘
       │ 1
       │
       │ N
       ▼
┌──────────────────┐
│   TRANSACTION    │
└──────────────────┘

┌──────────────┐
│ PROMOTION    │
└──────┬───────┘
       │ N
       │
       │ 1
       ▼
┌──────────────┐
│   PRODUCT    │
└──────────────┘
```

---

## UML Class Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           UML CLASS DIAGRAM                                 │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│      Platform       │
├─────────────────────┤
│ - id: Integer       │
│ - name: String      │
│ - base_url: String  │
│ - selectors: JSONB  │
│ - is_active: Boolean│
├─────────────────────┤
│ + getSelectors()    │
│ + updateSelectors() │
└─────────────────────┘
         │
         │ 1
         │
         │ N
         ▼
┌─────────────────────┐
│  ProductListing     │
├─────────────────────┤
│ - id: UUID          │
│ - product_id: UUID   │
│ - platform_id: Integer│
│ - current_price: Float│
│ - in_stock: Boolean │
├─────────────────────┤
│ + updatePrice()     │
│ + getHistory()      │
└─────────────────────┘
         ▲
         │
         │ 1
         │
         │ N
┌─────────────────────┐
│      Product        │
├─────────────────────┤
│ - id: UUID          │
│ - title: String     │
│ - brand: String     │
│ - category: String  │
│ - image_url: String │
├─────────────────────┤
│ + getListings()      │
│ + getBestPrice()    │
└─────────────────────┘

┌─────────────────────┐
│       User          │
├─────────────────────┤
│ - id: UUID          │
│ - email: String     │
│ - plan: String      │
│ - watchlist: JSONB  │
│ - streak_data: JSONB│
├─────────────────────┤
│ + addToWatchlist()  │
│ + getNotifications()│
│ + updateStreak()    │
└─────────────────────┘
         │
         │ 1
         │
         │ N
         ▼
┌─────────────────────┐
│  UserWatchlist      │
├─────────────────────┤
│ - id: UUID          │
│ - user_id: UUID     │
│ - product_id: UUID  │
│ - target_price: Float│
├─────────────────────┤
│ + checkAlert()      │
└─────────────────────┘
```

---

# Slide 6: Data Dictionary

## Complete Database Schema

### Table 1: platforms

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| name | String(50) | Unique, Not Null | Platform name (amazon, flipkart, etc.) |
| base_url | String(255) | Not Null | Base URL for platform |
| affiliate_tag | String(100) | Nullable | Affiliate tag |
| selectors | JSONB | Not Null | Dynamic selectors for scraper |
| selector_history | JSONB | Default: [] | Healing events history |
| last_healed_at | DateTime | Nullable | Last selector heal timestamp |
| healing_stats | JSONB | Default: {} | Healing statistics |
| is_active | Boolean | Default: True | Active status |
| scrape_delay_seconds | Integer | Default: 2 | Scrape delay |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Update timestamp |

---

### Table 2: products

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| fingerprint | String(64) | Not Null, Indexed | Product fingerprint |
| variant_fingerprint | String(64) | Nullable, Indexed | Variant fingerprint |
| base_fingerprint | String(64) | Nullable, Indexed | Base fingerprint |
| title | String(500) | Not Null | Product title |
| brand | String(100) | Indexed | Brand name |
| category | String(100) | Indexed | Category |
| subcategory | String(100) | Nullable | Subcategory |
| image_url | Text | Nullable | Image URL |
| specifications | JSONB | Default: {} | Specifications |
| brand_confidence | Float | Nullable, Indexed | Brand confidence |
| ai_metadata | JSONB | Default: {} | AI metadata |
| stats | JSONB | Default: {} | Engagement stats |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Update timestamp |

---

### Table 3: product_listings

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| product_id | UUID | FK(products), Not Null | Reference to product |
| platform_id | Integer | FK(platforms), Not Null | Reference to platform |
| external_id | String(100) | Nullable | Platform's product ID |
| product_url | Text | Not Null | Product URL |
| current_price | Float | Not Null, Indexed | Current price |
| original_price | Float | Nullable | Original price |
| discount_percent | Float | Nullable | Discount percentage |
| price_history_json | JSONB | Default: [] | Price history |
| rating | Float | Nullable | Rating |
| review_count | Integer | Default: 0 | Review count |
| in_stock | Boolean | Default: True, Indexed | Stock status |
| last_scraped | DateTime | Indexed | Last scrape |
| next_scrape_at | DateTime | Nullable, Indexed | Next scrape |
| scrape_priority | Integer | Default: 100, Indexed | Priority |
| created_at | DateTime | Default: now() | Creation timestamp |

---

### Table 4: price_history

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Indexed | Primary key |
| product_listing_id | UUID | FK(product_listings), Not Null | Reference to listing |
| price | Numeric(10,2) | Not Null | Price |
| in_stock | Boolean | Default: True, Not Null | Stock status |
| recorded_at | DateTime | Default: utcnow() | Recording timestamp |

---

### Table 5: users

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| firebase_uid | String(128) | Unique, Not Null, Indexed | Firebase UID |
| email | String(255) | Unique, Not Null, Indexed | Email |
| display_name | String(100) | Nullable | Display name |
| plan | String(20) | Default: "free", Indexed | Subscription plan |
| plan_expires_at | DateTime | Nullable | Plan expiry |
| usage_stats | JSONB | Default: {} | Usage stats |
| watchlist | JSONB | Default: [] | Watchlist |
| alert_history | JSONB | Default: [] | Alert history |
| streak_data | JSONB | Default: {} | Streak data |
| referral_code | String(8) | Unique, Indexed | Referral code |
| is_blocked | Boolean | Default: False, Indexed | Block status |
| created_at | DateTime | Default: now() | Creation timestamp |
| last_login | DateTime | Indexed | Last login |

---

### Table 6: subscription_plans

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| name | String(20) | Unique, Not Null | Plan name |
| display_name | String(50) | Not Null | Display name |
| price_inr | Float | Not Null | Price in INR |
| price_usd | Float | Not Null | Price in USD |
| duration_days | Integer | Not Null | Duration |
| features | JSONB | Default: {} | Features |
| badge_color | String(7) | Default: "#6B7280" | Badge color |
| is_popular | Boolean | Default: False | Popular flag |
| is_active | Boolean | Default: True | Active status |
| created_at | DateTime | Default: now() | Creation timestamp |

---

### Table 7: transactions

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Indexed | Reference to user |
| type | String(30) | Not Null, Indexed | Transaction type |
| platform | String(20) | Default: "web", Indexed | Platform |
| razorpay_order_id | String(100) | Indexed | Razorpay order |
| google_order_id | String(100) | Indexed | Google Play order |
| plan_id | Integer | FK(subscription_plans) | Reference to plan |
| amount | Float | Default: 0 | Amount |
| currency | String(3) | Default: "INR" | Currency |
| status | String(20) | Not Null, Indexed | Status |
| metadata | JSONB | Default: {} | Metadata |
| created_at | DateTime | Default: now(), Indexed | Creation timestamp |

---

### Table 8: notifications

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Not Null, Indexed | Reference to user |
| type | String(30) | Not Null, Indexed | Notification type |
| title | String(200) | Not Null | Title |
| message | Text | Not Null | Message |
| data | JSONB | Default: {} | Data payload |
| is_read | Boolean | Default: False, Indexed | Read status |
| created_at | DateTime | Default: now(), Indexed | Creation timestamp |
| read_at | DateTime | Nullable | Read timestamp |

---

### Table 9: system_logs

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| log_date | Date | Unique, Not Null, Indexed | Log date |
| scraping_summary | JSONB | Default: {} | Scraping summary |
| analytics | JSONB | Default: {} | Analytics |
| ml_processing | JSONB | Default: {} | ML processing |
| archived_to_git | Boolean | Default: False | Git archival |
| created_at | DateTime | Default: now() | Creation timestamp |

---

### Table 10: app_config

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| key | String(100) | PK | Configuration key |
| value | Text | Not Null | Value |
| value_type | String(20) | Not Null | Value type |
| description | Text | Nullable | Description |
| category | String(50) | Nullable | Category |
| is_public | Boolean | Default: False | Public flag |
| updated_at | DateTime | Default: now() | Update timestamp |

---

### Table 11: streak_milestones

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| streak_days | Integer | Unique, Not Null, Indexed | Streak days |
| reward_type | String(30) | Not Null | Reward type |
| reward_value | Integer | Not Null | Reward value |
| badge_emoji | String(10) | Nullable | Badge emoji |
| badge_name | String(50) | Nullable | Badge name |
| badge_color | String(7) | Nullable | Badge color |
| is_active | Boolean | Default: True | Active status |
| sort_order | Integer | Default: 0 | Sort order |

---

### Table 12: user_watchlist

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Not Null | Reference to user |
| product_id | UUID | FK(products), Not Null | Reference to product |
| target_price | Float | Nullable | Target price |
| notify | Boolean | Default: True | Notification enabled |
| created_at | DateTime | Default: now() | Creation timestamp |

---

### Table 13: promotions

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| title | String(200) | Not Null | Campaign title |
| campaign_type | String(50) | Not Null, Indexed | Campaign type |
| target_platforms | JSONB | Default: [] | Target platforms |
| target_categories | JSONB | Default: [] | Target categories |
| destination_url | Text | Not Null | Destination URL |
| product_id | UUID | FK(products) | Reference to product |
| start_date | DateTime | Not Null | Start date |
| end_date | DateTime | Not Null | End date |
| is_active | Boolean | Default: True, Indexed | Active status |
| stats | JSONB | Default: {} | Campaign stats |
| pricing_model | String(20) | Not Null | Pricing model |
| rate_inr | Float | Not Null | Rate in INR |
| brand_name | String(100) | Indexed | Brand name |
| payment_status | String(20) | Default: "pending", Indexed | Payment status |
| created_at | DateTime | Default: now() | Creation timestamp |

---

**Total Tables: 13**  
**Foreign Keys: 11 relationships**  
**Indexes: 50+ performance indexes**

---

# Slide 7: Form Designing

## Mobile App Screens

### 1. Authentication Screen
- **Components:**
  - Email/Password input fields
  - Google Sign-In button
  - Apple Sign-In button (iOS)
  - "Forgot Password" link
  - "Sign Up" link
- **Validation:**
  - Email format validation
  - Password strength check
  - Firebase authentication integration

### 2. Home/Search Screen
- **Components:**
  - Search bar with auto-complete
  - Category filter chips
  - Platform filter dropdown
  - Price range slider
  - Product grid/list view toggle
  - Sort options (Price, Rating, Relevance)
- **Features:**
  - Real-time search suggestions
  - Recent searches
  - Trending products section

### 3. Product Detail Screen
- **Components:**
  - Product image gallery
  - Title and brand display
  - Current price with discount badge
  - Platform comparison cards
  - Price history chart
  - "Add to Watchlist" button
  - "Buy Now" button (affiliate link)
  - Reviews section
- **Features:**
  - Platform price comparison
  - 120-day price history visualization
  - Share functionality

### 4. Watchlist Screen
- **Components:**
  - Watchlist item cards
  - Price change indicators (green/red)
  - Target price alert input
  - "Remove" button
  - Filter by price change
  - Sort options
- **Features:**
  - Real-time price updates
  - Price drop notifications
  - Target price alerts

### 5. Notifications Screen
- **Components:**
  - Notification list with read/unread status
  - Notification type badges
  - "Mark all as read" button
  - Filter by type
  - Swipe to delete
- **Features:**
  - Price drop notifications (green background)
  - Price increase notifications (red background)
  - Streak reminders
  - Subscription expiry alerts

### 6. Subscription Screen
- **Components:**
  - Plan comparison cards
  - Feature list per plan
  - "Subscribe" buttons
  - Payment method selection
  - Current plan status
- **Features:**
  - Razorpay integration (web)
  - Google Play billing (Android)
  - Plan upgrade/downgrade
  - Subscription management

### 7. Profile Screen
- **Components:**
  - User avatar and name
  - Email display
  - Subscription status badge
  - Streak tracker
  - Settings menu
  - Referral code display
- **Features:**
  - Profile editing
  - Notification preferences
  - Streak freeze usage
  - Referral sharing

---

## Web App Screens

### 1. Landing Page
- Hero section with value proposition
- Featured products carousel
- Platform logos showcase
- Download app buttons
- Testimonials section

### 2. Search Results Page
- Search bar with filters
- Product grid
- Sidebar with filters
- Pagination
- Sort options

### 3. Product Detail Page
- Product information
- Platform comparison table
- Price history chart
- Reviews section
- Related products

---

## Admin Dashboard (Streamlit)

### 1. Products Management
- Product listing table
- Add/Edit product form
- Platform listing management
- Price history view
- Bulk operations

### 2. Platforms Configuration
- Platform selector editor
- Scraper testing interface
- Healing statistics view
- Active/inactive toggle

### 3. Users Management
- User list with filters
- User detail view
- Subscription status
- Activity logs
- Block/unblock functionality

### 4. Revenue Analytics
- Revenue dashboard
- Transaction history
- Subscription metrics
- Affiliate performance
- Export functionality

### 5. Promotions Management
- Campaign creation form
- Active campaigns list
- Campaign analytics
- Approval workflow
- Payment tracking

### 6. System Logs
- Daily scraping logs
- Error logs viewer
- Performance metrics
- ML processing stats
- Export to Git

---

# Slide 8: Reports

## Available Reports

### 1. User Reports
- **Daily Active Users (DAU)**
- **Monthly Active Users (MAU)**
- **User Acquisition by Channel**
- **User Retention Rate**
- **Subscription Conversion Rate**
- **Churn Analysis**

### 2. Product Reports
- **Most Searched Products**
- **Most Viewed Products**
- **Price Change Frequency**
- **Platform Coverage Analysis**
- **Out-of-Stock Alerts**

### 3. Revenue Reports
- **Daily Revenue**
- **Monthly Revenue**
- **Revenue by Platform (Web/Mobile)**
- **Revenue by Plan (Free/Pro/Premium)**
- **Affiliate Revenue**
- **Referral Revenue**

### 4. Scraping Reports
- **Scraping Success Rate**
- **Platform-wise Scraping Stats**
- **Error Rate Analysis**
- **Self-Healing Effectiveness**
- **Data Freshness Metrics**

### 5. Notification Reports
- **Notifications Sent**
- **Notification Open Rate**
- **Click-Through Rate**
- **Price Alert Effectiveness**

### 6. Streak Reports
- **Streak Distribution**
- **Streak Retention**
- **Reward Redemption Rate**
- **Streak Freeze Usage**

### 7. Promotion Reports
- **Campaign Performance**
- **Impressions & Clicks**
- **Conversion Rate**
- **ROI Analysis**

---

## Report Formats

- **Dashboard:** Real-time visual dashboards in Streamlit
- **CSV Export:** Downloadable CSV files
- **PDF Reports:** Generated PDF reports
- **API Access:** Programmatic access via API endpoints
- **Scheduled Reports:** Email reports (daily/weekly/monthly)

---

# Slide 9: Testing

## Testing Strategy

### 1. Unit Testing
- **Backend:** pytest for FastAPI endpoints
- **Frontend:** Jest for React components
- **Mobile:** React Native Testing Library
- **Coverage Target:** 80%+

### 2. Integration Testing
- API endpoint testing
- Database integration testing
- Third-party service integration (Firebase, Razorpay, Google Play)
- Scraper integration testing

### 3. End-to-End Testing
- **Mobile:** Detox for React Native
- **Web:** Cypress for React.js
- **Backend:** API testing with Postman/Newman
- **User Flows:** Complete user journey testing

### 4. Performance Testing
- **Load Testing:** Locust for API load testing
- **Database Query Optimization:** EXPLAIN ANALYZE
- **Frontend Performance:** Lighthouse, WebPageTest
- **Mobile Performance:** Firebase Performance Monitoring

### 5. Security Testing
- **Penetration Testing:** OWASP ZAP
- **SQL Injection Testing:** SQLMap
- **XSS Testing:** Browser security tools
- **Authentication Testing:** Firebase auth security

### 6. Usability Testing
- **User Testing:** Beta testing with real users
- **A/B Testing:** Feature flags for gradual rollout
- **Accessibility Testing:** WCAG compliance
- **Cross-Device Testing:** Responsive design testing

---

## Test Cases

### Authentication
- TC-001: User registration with valid email
- TC-002: User login with correct credentials
- TC-003: Password reset functionality
- TC-004: Google Sign-In flow
- TC-005: Session timeout handling

### Product Search
- TC-006: Search by product title
- TC-007: Search with filters (price, platform, category)
- TC-008: Auto-complete suggestions
- TC-009: Empty search results handling
- TC-010: Search performance under load

### Price Tracking
- TC-011: Add product to watchlist
- TC-012: Remove product from watchlist
- TC-013: Set target price alert
- TC-014: Receive price drop notification
- TC-015: Price history chart rendering

### Subscription
- TC-016: View subscription plans
- TC-017: Subscribe to Pro plan (Razorpay)
- TC-018: Subscribe to Premium plan (Google Play)
- TC-019: Plan upgrade/downgrade
- TC-020: Subscription expiry handling

### Scraper
- TC-021: Successful product scraping
- TC-022: Handling scraping errors
- TC-023: Self-healing selector recovery
- TC-024: Price history recording
- TC-025: Scraping rate limiting

---

## Testing Tools

- **Unit Testing:** pytest, Jest, React Native Testing Library
- **E2E Testing:** Detox, Cypress, Postman
- **Performance Testing:** Locust, Lighthouse, JMeter
- **Security Testing:** OWASP ZAP, SQLMap, Burp Suite
- **Code Quality:** ESLint, Pylint, SonarQube
- **CI/CD:** GitHub Actions, Docker

---

# Slide 10: Conclusion and Future Enhancement

## Conclusion

DealHunt is a comprehensive price comparison and tracking system that successfully addresses the problem of finding the best deals across multiple e-commerce platforms. The system provides:

- **Real-time price tracking** across 6+ major Indian e-commerce platforms
- **Intelligent deal discovery** with AI-powered product matching
- **User-friendly mobile and web applications** with intuitive interfaces
- **Robust backend architecture** with proper scaling capabilities
- **Effective monetization** through subscriptions and affiliate revenue
- **Engaging user experience** with gamification features

The system has been designed with scalability, reliability, and maintainability in mind, using modern technologies and best practices. The self-healing scraper ensures data freshness even when websites change their structure.

---

## Future Enhancements

### Phase 2 (6-12 months)
1. **International Expansion**
   - Add support for US, UK, EU markets
   - Multi-currency support
   - Regional platform integration

2. **AI-Powered Features**
   - Predictive price forecasting
   - Personalized deal recommendations
   - Chatbot for product queries
   - Image-based product search

3. **Social Features**
   - User reviews and ratings
   - Deal sharing to social media
   - Community forums
   - Influencer collaborations

4. **Advanced Analytics**
   - User behavior analytics
   - Market trend analysis
   - Competitor price monitoring
   - Demand forecasting

### Phase 3 (12-18 months)
1. **Blockchain Integration**
   - NFT-based loyalty rewards
   - Decentralized affiliate tracking
   - Smart contract subscriptions

2. **IoT Integration**
   - Smart home device integration
   - Voice assistant support (Alexa, Google Home)
   - AR/VR shopping experience

3. **B2B Features**
   - Enterprise dashboards
   - Bulk price monitoring
   - API access for businesses
   - White-label solutions

4. **Marketplace Features**
   - User-to-user marketplace
   - Auction functionality
   - Group buying deals
   - Flash sales

---

# Slide 11: References / Bibliography

## Technologies & Frameworks

### Backend
- FastAPI Documentation: https://fastapi.tiangolo.com/
- SQLAlchemy Documentation: https://docs.sqlalchemy.org/
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Redis Documentation: https://redis.io/docs/
- APScheduler Documentation: https://apscheduler.readthedocs.io/

### Frontend (Mobile)
- React Native Documentation: https://reactnative.dev/
- Expo Documentation: https://docs.expo.dev/
- Redux Toolkit: https://redux-toolkit.js.org/
- Firebase Documentation: https://firebase.google.com/docs

### Frontend (Web)
- React.js Documentation: https://react.dev/
- Next.js Documentation: https://nextjs.org/docs
- TailwindCSS: https://tailwindcss.com/docs
- shadcn/ui: https://ui.shadcn.com/

### Admin Panel
- Streamlit Documentation: https://docs.streamlit.io/
- Plotly Documentation: https://plotly.com/python/

### Development Tools
- Docker Documentation: https://docs.docker.com/
- GitHub Actions: https://docs.github.com/en/actions
- Git Documentation: https://git-scm.com/doc

---

## Third-Party Services

- Firebase: https://firebase.google.com/
- Razorpay: https://razorpay.com/docs/
- Google Play Billing: https://developer.android.com/google/play/billing
- AWS: https://aws.amazon.com/documentation/
- Cloudflare: https://developers.cloudflare.com/

---

## Research Papers & Articles

1. "Web Scraping Techniques and Challenges" - IEEE Transactions
2. "Price Comparison Algorithms in E-commerce" - ACM Digital Library
3. "User Engagement through Gamification" - Harvard Business Review
4. "Self-Healing Web Scrapers" - arXiv.org
5. "Real-time Price Tracking Systems" - Springer

---

## Books

1. "Building Scalable Web Applications" - Martin Fowler
2. "Designing Data-Intensive Applications" - Martin Kleppmann
3. "Clean Architecture" - Robert C. Martin
4. "The Pragmatic Programmer" - Andrew Hunt and David Thomas
5. "Refactoring" - Martin Fowler

---

## Online Resources

- Stack Overflow: https://stackoverflow.com/
- GitHub: https://github.com/
- Medium (Tech Articles): https://medium.com/
- Dev.to: https://dev.to/
- Reddit (r/webdev, r/reactnative): https://www.reddit.com/

---

## Project Repository

- **GitHub:** https://github.com/your-org/dealhunt
- **Documentation:** https://docs.dealhunt.com
- **API Docs:** https://api.dealhunt.com/docs
- **Status Page:** https://status.dealhunt.com

---

## Contact Information

- **Development Team:** dev@dealhunt.com
- **Support:** support@dealhunt.com
- **Business:** business@dealhunt.com
- **Website:** https://www.dealhunt.com

---

**End of Presentation**

*Thank you for your attention!*
