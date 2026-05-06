# DealHunt Database Documentation

## Table of Contents
1. [Overview](#overview)
2. [Tables Not Working](#tables-not-working)
3. [Data Dictionary](#data-dictionary)
4. [Foreign Key Relationships](#foreign-key-relationships)
5. [Data Flow Diagram](#data-flow-diagram)
6. [Page to Table Mapping](#page-to-table-mapping)

---

## Overview

**Total Tables: 13**

| # | Table Name | Purpose | Status |
|---|------------|---------|--------|
| 1 | platforms | Platform configurations with self-healing history | ✅ Working |
| 2 | products | Master product catalog with deduplication | ✅ Working |
| 3 | product_listings | Platform-specific links with live pricing | ✅ Working |
| 4 | price_history | Price history tracking for products | ✅ Working |
| 5 | users | User accounts with subscription and anti-abuse | ✅ Working |
| 6 | subscription_plans | Subscription plan configurations | ✅ Working |
| 7 | transactions | Unified revenue tracking | ✅ Working |
| 8 | notifications | User alerts for price drops and events | ✅ Working |
| 9 | system_logs | Daily operational logs | ✅ Working |
| 10 | app_config | Feature flags and runtime configuration | ✅ Working |
| 11 | streak_milestones | Gamification reward configuration | ✅ Working |
| 12 | user_watchlist | User watchlist items | ✅ Working |
| 13 | promotions | Brand promotion campaigns | ⚠️ Partially Implemented |

---

## Tables Not Working

### ⚠️ promotions (Partially Implemented)

**Status:** Table exists but frontend integration is incomplete

**Issues:**
- Admin panel has promotion management but frontend doesn't display promotions
- Promotion targeting logic exists but not actively used
- Analytics tracking for promotions is not connected to transaction system

**Recommendation:** Complete frontend integration or remove if not needed

---

## Data Dictionary

### 1. platforms

**Purpose:** Stores platform configurations with self-healing history

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| name | String(50) | Unique, Not Null, Indexed | Platform name (amazon, flipkart, etc.) |
| base_url | String(255) | Not Null | Base URL for platform |
| affiliate_tag | String(100) | Nullable | Affiliate tag for tracking |
| selectors | JSONB | Not Null, Default: {} | Dynamic selectors for self-healing scraper |
| selector_history | JSONB | Default: [] | List of healing events |
| last_healed_at | DateTime | Nullable, Indexed | Timestamp of last selector heal |
| healing_stats | JSONB | Default: {} | Healing statistics (attempts, successes, fields) |
| is_active | Boolean | Default: True, Indexed | Platform active status |
| scrape_delay_seconds | Integer | Default: 2 | Delay between scrapes |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Last update timestamp |

**Indexes:**
- idx_platforms_active (is_active)
- idx_platforms_last_healed (last_healed_at)

---

### 2. products

**Purpose:** Master product catalog with deduplication

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| fingerprint | String(64) | Not Null, Indexed | Product fingerprint for deduplication |
| variant_fingerprint | String(64) | Nullable, Indexed | Variant-specific fingerprint |
| base_fingerprint | String(64) | Nullable, Indexed | Base product fingerprint |
| variant_type | String(100) | Nullable | Type of variant (storage, color, etc.) |
| storage_gb | Integer | Nullable | Storage capacity in GB |
| color | String(50) | Nullable | Product color |
| condition | String(50) | Default: "new" | Product condition |
| title | String(500) | Not Null | Product title |
| brand | String(100) | Indexed | Product brand |
| category | String(100) | Indexed | Product category |
| subcategory | String(100) | Nullable | Product subcategory |
| image_url | Text | Nullable | Product image URL |
| specifications | JSONB | Default: {} | Product specifications |
| brand_confidence | Float | Nullable, Indexed | Confidence score for brand extraction |
| brand_source | String(50) | Nullable | Source of brand extraction |
| color_confidence | Float | Nullable, Indexed | Confidence score for color extraction |
| color_source | String(50) | Nullable | Source of color extraction |
| specs_confidence | Float | Nullable | Confidence score for specs extraction |
| specs_source | String(50) | Nullable | Source of specs extraction |
| last_enriched_at | DateTime | Nullable, Indexed | Last enrichment timestamp |
| enrichment_version | Integer | Default: 1 | Enrichment algorithm version |
| ai_metadata | JSONB | Default: {} | AI-generated metadata (tags, quality, deal score) |
| stats | JSONB | Default: {} | Engagement statistics (views, clicks, watches) |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Last update timestamp |

**Indexes:**
- idx_products_fingerprint (fingerprint)
- idx_products_variant_fingerprint (variant_fingerprint)
- idx_products_base_fingerprint (base_fingerprint)
- idx_products_storage_color (storage_gb, color)
- idx_products_category (category)
- idx_products_brand (brand)
- idx_products_brand_confidence (brand_confidence)
- idx_products_color_confidence (color_confidence)
- idx_products_last_enriched (last_enriched_at)
- idx_products_title_search (title, GIN)
- idx_products_ai_tags (ai_metadata, GIN)
- idx_products_stats_views (stats['views'] DESC)

---

### 3. product_listings

**Purpose:** Links products to platforms with live pricing

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| product_id | UUID | FK(products), Not Null, Indexed | Reference to product |
| platform_id | Integer | FK(platforms), Not Null, Indexed | Reference to platform |
| external_id | String(100) | Nullable | Platform's product ID |
| variant_fingerprint | String(64) | Nullable, Indexed | For exact variant matching |
| product_url | Text | Not Null | Product URL on platform |
| affiliate_url | Text | Nullable | Affiliate URL |
| current_price | Float | Not Null, Indexed | Current price |
| original_price | Float | Nullable | Original price |
| discount_percent | Float | Nullable | Discount percentage |
| currency | String(3) | Default: "INR" | Currency code |
| price_history_json | JSONB | Default: [] | Price history (last 120 days) |
| rating | Float | Nullable | Product rating |
| review_count | Integer | Default: 0 | Number of reviews |
| review_summary | JSONB | Default: {} | Review summary data |
| in_stock | Boolean | Default: True, Indexed | Stock status |
| stock_count | Integer | Nullable | Stock count |
| delivery_days | Integer | Nullable | Delivery days |
| last_scraped | DateTime | Indexed | Last scrape timestamp |
| next_scrape_at | DateTime | Nullable, Indexed | Next scheduled scrape |
| last_price_change_at | DateTime | Nullable, Indexed | Last price change timestamp |
| scrape_priority | Integer | Default: 100, Indexed | Scrape priority |
| extraction_confidence | Float | Nullable, Indexed | Data extraction confidence |
| extraction_method | String(32) | Nullable | Extraction method used |
| data_source | String(32) | Nullable | Data source |
| seller_name | String(255) | Nullable | Seller name |
| seller_rating | Float | Nullable | Seller rating |
| scrape_error_count | Integer | Default: 0 | Number of scrape errors |
| last_error | Text | Nullable | Last error message |
| created_at | DateTime | Default: now() | Creation timestamp |

**Foreign Keys:**
- product_id → products.id (CASCADE DELETE)
- platform_id → platforms.id (CASCADE DELETE)

**Unique Constraints:**
- uq_platform_external (platform_id, external_id)
- uq_variant_per_platform (variant_fingerprint, platform_id, external_id)

**Indexes:**
- idx_listings_product (product_id)
- idx_listings_platform (platform_id)
- idx_listings_variant_fp (variant_fingerprint)
- idx_listings_price (current_price)
- idx_listings_scraped (last_scraped)
- idx_listings_next_scrape (next_scrape_at)
- idx_listings_last_price_change (last_price_change_at)
- idx_listings_scrape_priority (scrape_priority)
- idx_listings_platform_due (platform_id, next_scrape_at, scrape_priority)
- idx_listings_platform_confidence (platform_id, extraction_confidence)
- idx_listings_stock (in_stock, WHERE in_stock = True)

---

### 4. price_history

**Purpose:** Price history tracking for products

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Indexed | Primary key |
| product_listing_id | UUID | FK(product_listings), Not Null | Reference to product listing |
| price | Numeric(10,2) | Not Null | Price at recording time |
| in_stock | Boolean | Default: True, Not Null | Stock status |
| recorded_at | DateTime | Default: utcnow() | Recording timestamp |

**Foreign Keys:**
- product_listing_id → product_listings.id (NO ACTION)

**Indexes:**
- idx_price_history_listing_date (product_listing_id, recorded_at)

---

### 5. users

**Purpose:** User accounts with subscription management and anti-abuse tracking

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| firebase_uid | String(128) | Unique, Not Null, Indexed | Firebase user ID |
| email | String(255) | Unique, Not Null, Indexed | User email |
| email_verified | Boolean | Default: False | Email verification status |
| display_name | String(100) | Nullable | Display name |
| photo_url | Text | Nullable | Profile photo URL |
| hardware_id | String(128) | Indexed | Hashed device ID |
| ip_addresses | JSONB | Default: [] | Last 10 IP addresses |
| device_info | JSONB | Default: {} | Device information |
| fcm_token | Text | Nullable | FCM push notification token |
| notification_preferences | JSONB | Default: {} | Notification preferences |
| plan | String(20) | Default: "free", Indexed | Subscription plan |
| plan_expires_at | DateTime | Nullable | Plan expiration date |
| subscription_platform | String(20) | Nullable | Subscription platform (web/android/ios) |
| usage_stats | JSONB | Default: {} | Usage statistics |
| watchlist | JSONB | Default: [] | Denormalized watchlist |
| alert_history | JSONB | Default: [] | Last 50 alerts |
| streak_data | JSONB | Default: {} | Streak gamification data |
| referral_code | String(8) | Unique, Indexed | Referral code |
| referred_by | String(8) | Indexed | Who referred this user |
| referral_count | Integer | Default: 0 | Number of referrals |
| referral_rewards | JSONB | Default: {} | Referral rewards |
| is_blocked | Boolean | Default: False, Indexed | Block status |
| block_reason | Text | Nullable | Block reason |
| blocked_at | DateTime | Nullable | Block timestamp |
| created_at | DateTime | Default: now() | Creation timestamp |
| last_login | DateTime | Indexed | Last login timestamp |
| last_active | DateTime | Nullable | Last activity timestamp |

**Check Constraints:**
- check_valid_plan: plan IN ('free', 'pro', 'premium')

**Indexes:**
- idx_users_email (email)
- idx_users_firebase (firebase_uid)
- idx_users_plan (plan)
- idx_users_referral_code (referral_code)
- idx_users_last_login (last_login)
- idx_users_active (is_blocked, WHERE is_blocked = False)

---

### 6. subscription_plans

**Purpose:** Subscription plan configurations

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| name | String(20) | Unique, Not Null | Plan name (free/pro/premium) |
| display_name | String(50) | Not Null | Display name |
| price_inr | Float | Not Null | Price in INR |
| price_usd | Float | Not Null | Price in USD |
| duration_days | Integer | Not Null | Plan duration in days |
| features | JSONB | Default: {} | Plan features |
| badge_color | String(7) | Default: "#6B7280" | Badge color hex |
| badge_emoji | String(10) | Nullable | Badge emoji |
| tagline | String(100) | Nullable | Plan tagline |
| is_popular | Boolean | Default: False | Popular plan flag |
| is_active | Boolean | Default: True | Active status |
| sort_order | Integer | Default: 0 | Display order |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Last update timestamp |

---

### 7. transactions

**Purpose:** All monetary events (payments, affiliate clicks, conversions)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Indexed | Reference to user |
| type | String(30) | Not Null, Indexed | Transaction type |
| platform | String(20) | Default: "web", Indexed | Payment platform |
| razorpay_order_id | String(100) | Indexed | Razorpay order ID |
| razorpay_payment_id | String(100) | Nullable | Razorpay payment ID |
| razorpay_signature | String(255) | Nullable | Razorpay signature |
| purchase_token | Text | Nullable | Google Play purchase token |
| google_order_id | String(100) | Indexed | Google Play order ID |
| acknowledgement_state | String(20) | Default: "pending" | Acknowledgement state |
| plan_id | Integer | FK(subscription_plans) | Reference to plan |
| amount | Float | Default: 0 | Transaction amount |
| currency | String(3) | Default: "INR" | Currency code |
| commission_earned | Float | Default: 0 | Commission earned |
| product_id | UUID | FK(products) | Reference to product |
| platform_id | Integer | FK(platforms) | Reference to platform |
| listing_price | Float | Nullable | Listing price at time |
| status | String(20) | Not Null, Indexed | Transaction status |
| metadata | JSONB | Default: {} | Flexible metadata |
| created_at | DateTime | Default: now(), Indexed | Creation timestamp |
| processed_at | DateTime | Nullable | Processing timestamp |

**Foreign Keys:**
- user_id → users.id (CASCADE DELETE)
- plan_id → subscription_plans.id (NO ACTION)
- product_id → products.id (SET NULL)
- platform_id → platforms.id (SET NULL)

**Transaction Types:**
- payment, affiliate_click, affiliate_conversion, search, ai_search, alert_sent, referral_signup

**Statuses:**
- pending, success, failed, refunded, clicked, converted

**Indexes:**
- idx_transactions_user (user_id)
- idx_transactions_type (type)
- idx_transactions_status (status)
- idx_transactions_created (created_at)
- idx_transactions_platform (platform)
- idx_transactions_purchase_token (purchase_token, WHERE NOT NULL)
- idx_transactions_google_order (google_order_id, WHERE NOT NULL)
- idx_transactions_revenue (type, status, WHERE type IN ('payment', 'affiliate_conversion') AND status = 'success')

---

### 8. notifications

**Purpose:** User notifications for price drops, stock updates, and events

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Not Null, Indexed | Reference to user |
| type | String(30) | Not Null, Indexed | Notification type |
| title | String(200) | Not Null | Notification title |
| message | Text | Not Null | Notification message |
| data | JSONB | Default: {} | Flexible data (product_id, prices, etc.) |
| is_read | Boolean | Default: False, Indexed | Read status |
| created_at | DateTime | Default: now(), Indexed | Creation timestamp |
| read_at | DateTime | Nullable | Read timestamp |

**Foreign Keys:**
- user_id → users.id (CASCADE DELETE)

**Notification Types:**
- price_drop, back_in_stock, streak_reminder, subscription_expiry

**Indexes:**
- idx_notifications_user (user_id)
- idx_notifications_user_unread (user_id, is_read, WHERE is_read = False)
- idx_notifications_created (created_at)
- idx_notifications_type (type)

---

### 9. system_logs

**Purpose:** Daily operational logs for monitoring and analytics

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| log_date | Date | Unique, Not Null, Indexed | Log date |
| scraping_summary | JSONB | Default: {} | Scraping summary |
| analytics | JSONB | Default: {} | Analytics data |
| ml_processing | JSONB | Default: {} | ML processing stats |
| archived_to_git | Boolean | Default: False | Git archival status |
| archive_path | String(255) | Nullable | Archive path |
| archive_size_mb | Float | Nullable | Archive size |
| github_commit_hash | String(40) | Nullable | Git commit hash |
| github_committed_at | DateTime | Nullable | Git commit timestamp |
| created_at | DateTime | Default: now() | Creation timestamp |

**Indexes:**
- idx_system_logs_date (log_date)

---

### 10. app_config

**Purpose:** Application configuration key-value store

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| key | String(100) | PK | Configuration key |
| value | Text | Not Null | Configuration value |
| value_type | String(20) | Not Null | Value type (string/number/boolean/json) |
| description | Text | Nullable | Key description |
| category | String(50) | Nullable | Key category |
| is_public | Boolean | Default: False | Public exposure flag |
| updated_at | DateTime | Default: now(), On update: now() | Last update timestamp |
| updated_by | String(100) | Nullable | Updater (admin/system) |

---

### 11. streak_milestones

**Purpose:** Gamification reward configuration

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | PK, Auto-increment | Primary key |
| streak_days | Integer | Unique, Not Null, Indexed | Streak day count |
| reward_type | String(30) | Not Null | Reward type |
| reward_value | Integer | Not Null | Reward value |
| badge_emoji | String(10) | Nullable | Badge emoji |
| badge_name | String(50) | Nullable | Badge name |
| badge_color | String(7) | Nullable | Badge color hex |
| announcement_text | String(200) | Nullable | Announcement text |
| confetti_enabled | Boolean | Default: True | Confetti animation |
| is_active | Boolean | Default: True | Active status |
| sort_order | Integer | Default: 0 | Display order |

**Reward Types:**
- searches, premium_days, watchlist_slots, badge

**Indexes:**
- idx_streak_days (streak_days)

---

### 12. user_watchlist

**Purpose:** User watchlist items

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| user_id | UUID | FK(users), Not Null | Reference to user |
| product_id | UUID | FK(products), Not Null | Reference to product |
| target_price | Float | Nullable | Target price alert |
| notify | Boolean | Default: True | Notification enabled |
| created_at | DateTime | Default: now() | Creation timestamp |

**Foreign Keys:**
- user_id → users.id (CASCADE DELETE)
- product_id → products.id (CASCADE DELETE)

**Unique Constraints:**
- uq_user_product_watchlist (user_id, product_id)

**Indexes:**
- ix_watchlist_user (user_id)

---

### 13. promotions

**Purpose:** Brand promotion campaigns

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, Default: uuid4 | Primary key |
| title | String(200) | Not Null | Campaign title |
| description | Text | Nullable | Campaign description |
| campaign_type | String(50) | Not Null, Indexed | Campaign type |
| target_platforms | JSONB | Default: [] | Target platforms |
| target_categories | JSONB | Default: [] | Target categories |
| target_user_plan | JSONB | Default: ["free", "pro"] | Target user plans |
| target_min_users | Integer | Default: 0 | Minimum active users |
| target_max_users | Integer | Nullable | Maximum active users |
| image_url | Text | Nullable | Campaign image URL |
| cta_text | String(100) | Nullable | Call-to-action text |
| destination_url | Text | Not Null | Destination URL |
| product_id | UUID | FK(products) | Reference to product |
| position | Integer | Default: 1 | Display position |
| priority | Integer | Default: 5 | Display priority |
| max_impressions | Integer | Nullable | Max impressions |
| max_clicks | Integer | Nullable | Max clicks |
| max_budget_inr | Float | Nullable | Max budget |
| start_date | DateTime | Not Null | Campaign start |
| end_date | DateTime | Not Null | Campaign end |
| is_active | Boolean | Default: True, Indexed | Active status |
| is_approved | Boolean | Default: True | Approval status |
| stats | JSONB | Default: {} | Campaign stats |
| pricing_model | String(20) | Not Null | Pricing model |
| rate_inr | Float | Not Null | Rate in INR |
| pricing_tiers | JSONB | Default: [] | Pricing tiers |
| brand_name | String(100) | Indexed | Brand name |
| brand_contact_email | String(255) | Nullable | Contact email |
| payment_status | String(20) | Default: "pending", Indexed | Payment status |
| created_at | DateTime | Default: now() | Creation timestamp |
| updated_at | DateTime | On update: now() | Last update timestamp |
| created_by | String(255) | Nullable | Creator email |

**Foreign Keys:**
- product_id → products.id (SET NULL)

**Campaign Types:**
- featured_product, banner, sponsored_search, push_notification, takeover

**Pricing Models:**
- cpm, cpc, flat

**Payment Statuses:**
- pending, paid, refunded, cancelled

**Check Constraints:**
- check_valid_campaign_type: campaign_type IN ('featured_product', 'banner', 'sponsored_search', 'push_notification', 'takeover')
- check_valid_pricing_model: pricing_model IN ('cpm', 'cpc', 'flat')
- check_valid_payment_status: payment_status IN ('pending', 'paid', 'refunded', 'cancelled')

**Indexes:**
- idx_promotions_active (is_active, start_date, end_date)
- idx_promotions_type (campaign_type)
- idx_promotions_brand (brand_name)
- idx_promotions_dates (start_date, end_date)

---

## Foreign Key Relationships

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FOREIGN KEY RELATIONSHIPS                          │
└─────────────────────────────────────────────────────────────────────────────┘

platforms
    ├─> product_listings (platform_id → platforms.id) [CASCADE DELETE]
    └─> transactions (platform_id → platforms.id) [SET NULL]

products
    ├─> product_listings (product_id → products.id) [CASCADE DELETE]
    ├─> price_history (product_listing_id → product_listings.id) [NO ACTION]
    ├─> transactions (product_id → products.id) [SET NULL]
    ├─> user_watchlist (product_id → products.id) [CASCADE DELETE]
    └─> promotions (product_id → products.id) [SET NULL]

product_listings
    └─> price_history (product_listing_id → product_listings.id) [NO ACTION]

users
    ├─> transactions (user_id → users.id) [CASCADE DELETE]
    ├─> notifications (user_id → users.id) [CASCADE DELETE]
    └─> user_watchlist (user_id → users.id) [CASCADE DELETE]

subscription_plans
    └─> transactions (plan_id → subscription_plans.id) [NO ACTION]
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW DIAGRAM                               │
└─────────────────────────────────────────────────────────────────────────────┘

FRONTEND (dealhunt-app)
│
├─> AUTHENTICATION FLOW
│   └─> Firebase Auth
│       └─> users table (auto-create user on first login)
│
├─> SEARCH FLOW
│   └─> SearchScreen
│       ├─> products table (search by title, category, brand)
│       ├─> product_listings table (get prices across platforms)
│       └─> platforms table (platform info)
│
├─> PRODUCT DETAIL FLOW
│   └─> ProductDetailScreen
│       ├─> products table (product info)
│       ├─> product_listings table (listings across platforms)
│       ├─> platforms table (platform info)
│       └─> price_history table (price history)
│
├─> WATCHLIST FLOW
│   └─> WatchlistScreen
│       ├─> user_watchlist table (watchlist items)
│       ├─> products table (product info)
│       ├─> product_listings table (current prices)
│       └─> users table (denormalized watchlist)
│
├─> NOTIFICATIONS FLOW
│   └─> NotificationsScreen
│       └─> notifications table (user notifications)
│
├─> SUBSCRIPTION FLOW
│   └─> SubscriptionScreen
│       ├─> subscription_plans table (plan details)
│       ├─> transactions table (payment records)
│       └─> users table (update plan)
│
└─> STREAK FLOW
    └─> StreakTracker
        ├─> streak_milestones table (reward config)
        └─> users table (streak_data)


BACKEND (FastAPI)
│
├─> SCRAPING FLOW
│   └─> Daily Scrape Job
│       ├─> platforms table (get selectors)
│       ├─> product_listings table (update prices)
│       ├─> price_history table (add price points)
│       └─> system_logs table (log scraping stats)
│
├─> PRICE ALERT FLOW
│   └─> Check Price Alerts Job
│       ├─> user_watchlist table (get watchlist items)
│       ├─> product_listings table (check prices)
│       ├─> notifications table (create alerts)
│       └─> users table (update alert_history)
│
├─> ADMIN FLOW
│   └─> Admin Streamlit
│       ├─> products table (CRUD operations)
│       ├─> product_listings table (CRUD operations)
│       ├─> price_history table (view/delete history)
│       ├─> platforms table (manage platforms)
│       ├─> users table (view users)
│       ├─> transactions table (view revenue)
│       ├─> promotions table (manage campaigns)
│       └─> system_logs table (view logs)
│
└─> CONFIG FLOW
    └─> AppConfig
        └─> app_config table (runtime configuration)
```

---

## Page to Table Mapping

### Frontend Pages (dealhunt-app)

| Page | Tables Accessed | Operations |
|------|-----------------|------------|
| **AuthScreen** | users | CREATE (auto-create user) |
| **SearchScreen** | products, product_listings, platforms | READ (search, filter, sort) |
| **ProductDetailScreen** | products, product_listings, platforms, price_history | READ (product info, listings, history) |
| **WatchlistScreen** | user_watchlist, products, product_listings, users | CREATE, READ, DELETE (watchlist CRUD) |
| **NotificationsScreen** | notifications, users | READ, UPDATE (mark as read) |
| **SubscriptionScreen** | subscription_plans, transactions, users | READ (plans), CREATE (payment), UPDATE (user plan) |
| **ProfileScreen** | users | READ, UPDATE (profile settings) |
| **StreakTracker** | streak_milestones, users | READ (milestones), UPDATE (streak data) |

### Backend Jobs

| Job | Tables Accessed | Operations |
|-----|-----------------|------------|
| **daily_scrape.py** | platforms, product_listings, price_history, system_logs | READ (platforms), UPDATE (listings), CREATE (price_history), CREATE/UPDATE (logs) |
| **check_price_alerts.py** | user_watchlist, product_listings, notifications, users | READ (watchlist, listings), CREATE (notifications), UPDATE (users) |

### Admin Panel (admin_streamlit)

| Page | Tables Accessed | Operations |
|------|-----------------|------------|
| **Products Page** | products, product_listings, price_history, platforms | CRUD (products, listings), DELETE (price history) |
| **Platforms Page** | platforms | CRUD (platforms) |
| **Users Page** | users, transactions | READ (users, transactions) |
| **Revenue Page** | transactions | READ (revenue data) |
| **Promotions Page** | promotions, products | CRUD (promotions) |
| **Logs Page** | system_logs | READ (operational logs) |

---

## Summary

- **Total Tables:** 13
- **Working Tables:** 12
- **Partially Working Tables:** 1 (promotions)
- **Primary Keys:** Mix of UUID and Integer
- **Foreign Keys:** 11 relationships with CASCADE DELETE, SET NULL, or NO ACTION
- **Indexes:** 50+ indexes for performance optimization
- **JSONB Columns:** Used for flexible data storage (selectors, stats, metadata, etc.)
- **Cascade Deletes:** Implemented on critical relationships (users, products, platforms)
