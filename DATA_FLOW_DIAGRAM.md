# DealHunt Data Flow Diagram (DFD)
## Field-Level Table Connections
*Excluding Notification and Promotion tables*

---

```mermaid
erDiagram
    %% ========================================================================
    %% CORE TABLES
    %% ========================================================================
    
    PLATFORMS {
        int id PK
        string name UK
        string base_url
        string affiliate_tag
        jsonb selectors
        jsonb selector_history
        datetime last_healed_at
        jsonb healing_stats
        boolean is_active
        int scrape_delay_seconds
        datetime created_at
        datetime updated_at
    }
    
    PRODUCTS {
        uuid id PK
        string fingerprint UK,IDX
        string variant_fingerprint IDX
        string base_fingerprint IDX
        string variant_type
        int storage_gb
        string color
        string condition
        string title
        string brand IDX
        string category IDX
        string subcategory
        text image_url
        jsonb specifications
        float brand_confidence IDX
        string brand_source
        float color_confidence IDX
        string color_source
        float specs_confidence
        string specs_source
        datetime last_enriched_at IDX
        int enrichment_version
        jsonb ai_metadata
        jsonb stats
        datetime created_at
        datetime updated_at
    }
    
    PRODUCT_LISTINGS {
        uuid id PK
        uuid product_id FK,IDX
        int platform_id FK,IDX
        string external_id
        string variant_fingerprint IDX
        text product_url
        text affiliate_url
        float current_price IDX
        float original_price
        float discount_percent
        string currency
        jsonb price_history
        float rating
        int review_count
        jsonb review_summary
        boolean in_stock IDX
        int stock_count
        int delivery_days
        datetime last_scraped IDX
        datetime next_scrape_at IDX
        datetime last_price_change_at IDX
        int scrape_priority IDX
        float extraction_confidence IDX
        string extraction_method
        string data_source
        string seller_name
        float seller_rating
        int scrape_error_count
        text last_error
        datetime created_at
    }
    
    PRICE_HISTORY {
        int id PK
        uuid product_listing_id FK
        numeric price
        boolean in_stock
        datetime recorded_at
    }
    
    USERS {
        uuid id PK
        string firebase_uid UK,IDX
        string email UK,IDX
        boolean email_verified
        string display_name
        text photo_url
        string hardware_id IDX
        jsonb ip_addresses
        jsonb device_info
        text fcm_token
        jsonb notification_preferences
        string plan IDX
        datetime plan_expires_at
        string subscription_platform
        jsonb usage_stats
        jsonb watchlist
        jsonb alert_history
        jsonb streak_data
        string referral_code UK,IDX
        string referred_by IDX
        int referral_count
        jsonb referral_rewards
        boolean is_blocked IDX
        text block_reason
        datetime blocked_at
        datetime created_at
        datetime last_login IDX
        datetime last_active
    }
    
    SUBSCRIPTION_PLANS {
        int id PK
        string name UK
        string display_name
        float price_inr
        float price_usd
        int duration_days
        jsonb features
        string badge_color
        string badge_emoji
        string tagline
        boolean is_popular
        boolean is_active
        int sort_order
        datetime created_at
        datetime updated_at
    }
    
    TRANSACTIONS {
        uuid id PK
        uuid user_id FK,IDX
        string type IDX
        string platform IDX
        string razorpay_order_id IDX
        string razorpay_payment_id
        string razorpay_signature
        text purchase_token
        string google_order_id IDX
        string acknowledgement_state
        int plan_id FK
        float amount
        string currency
        float commission_earned
        uuid product_id FK
        int platform_id FK
        float listing_price
        string status IDX
        jsonb metadata
        datetime created_at IDX
        datetime processed_at
    }
    
    USER_WATCHLIST {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        float target_price
        boolean notify
        datetime created_at
    }
    
    SYSTEM_LOGS {
        int id PK
        date log_date UK,IDX
        jsonb scraping_summary
        jsonb analytics
        jsonb ml_processing
        boolean archived_to_git
        string archive_path
        float archive_size_mb
        string github_commit_hash
        datetime github_committed_at
        datetime created_at
    }
    
    APP_CONFIG {
        string key PK
        text value
        string value_type
        text description
        string category
        boolean is_public
        datetime updated_at
        string updated_by
    }
    
    STREAK_MILESTONES {
        int id PK
        int streak_days UK,IDX
        string reward_type
        int reward_value
        string badge_emoji
        string badge_name
        string badge_color
        string announcement_text
        boolean confetti_enabled
        boolean is_active
        int sort_order
    }
    
    %% ========================================================================
    %% RELATIONSHIPS WITH FIELD CONNECTIONS
    %% ========================================================================
    
    PLATFORMS ||--o{ PRODUCT_LISTINGS : "platform.id -> product_listings.platform_id"
    
    PRODUCTS ||--o{ PRODUCT_LISTINGS : "products.id -> product_listings.product_id"
    PRODUCTS ||--o{ USER_WATCHLIST : "products.id -> user_watchlist.product_id"
    PRODUCTS ||--o{ TRANSACTIONS : "products.id -> transactions.product_id (affiliate)"
    
    PRODUCT_LISTINGS ||--o{ PRICE_HISTORY : "product_listings.id -> price_history.product_listing_id"
    
    USERS ||--o{ TRANSACTIONS : "users.id -> transactions.user_id"
    USERS ||--o{ USER_WATCHLIST : "users.id -> user_watchlist.user_id"
    
    SUBSCRIPTION_PLANS ||--o{ TRANSACTIONS : "subscription_plans.id -> transactions.plan_id"
    
    %% ========================================================================
    %% DATA FLOW DESCRIPTIONS
    %% ========================================================================
```

---

## Data Flow Descriptions

### 1. Scraping Flow
```
PLATFORMS (selectors, base_url) 
    ↓
PRODUCT_LISTINGS (product_url, platform_id)
    ↓ Playwright Scraper
PRODUCT_LISTINGS (current_price, rating, in_stock, last_scraped)
    ↓
PRICE_HISTORY (price, in_stock, recorded_at)
```

### 2. Product Matching Flow
```
PRODUCT_LISTINGS (title, brand, specifications)
    ↓ AI Enrichment (Groq)
PRODUCTS (fingerprint, variant_fingerprint, brand_confidence, color_confidence)
    ↓ Cross-Platform Matching
PRODUCT_LISTINGS (variant_fingerprint, product_id)
```

### 3. User Subscription Flow
```
USERS (firebase_uid, email)
    ↓ Firebase Auth
USERS (plan, plan_expires_at, subscription_platform)
    ↓ Payment (Razorpay/Google Play)
TRANSACTIONS (user_id, type='payment', platform, amount, status)
    ↓ Plan Lookup
SUBSCRIPTION_PLANS (id -> plan_id)
```

### 4. Watchlist & Alerts Flow
```
USERS (id)
    ↓ Add to Watchlist
USER_WATCHLIST (user_id, product_id, target_price)
    ↓ Price Check
PRODUCT_LISTINGS (product_id, current_price)
    ↓ Compare with target
USER_WATCHLIST (target_price)
    ↓ Alert Trigger (would use Notifications table - excluded)
```

### 5. Affiliate Tracking Flow
```
PRODUCT_LISTINGS (affiliate_url, current_price, platform_id)
    ↓ User Click
TRANSACTIONS (type='affiliate_click', product_id, platform_id, listing_price)
    ↓ Conversion
TRANSACTIONS (type='affiliate_conversion', commission_earned, status='success')
```

### 6. Price History Flow
```
PRODUCT_LISTINGS (id, current_price, in_stock)
    ↓ Daily Scrape
PRICE_HISTORY (product_listing_id, price, in_stock, recorded_at)
    ↓ 120-day retention
PRODUCT_LISTINGS (price_history JSONB)
```

### 7. Self-Healing Scraper Flow
```
PLATFORMS (selectors, healing_stats)
    ↓ Scraping Failure
PLATFORMS (selector_history, last_healed_at)
    ↓ AI Selector Repair
PLATFORMS (selectors updated, healing_stats incremented)
```

### 8. Gamification Flow
```
USERS (streak_data, last_login)
    ↓ Daily Check-in
USERS (streak_data.current_streak incremented)
    ↓ Milestone Check
STREAK_MILESTONES (streak_days, reward_type, reward_value)
    ↓ Reward Applied
USERS (usage_stats updated)
```

---

## Field-Level Connection Details

### Primary Key → Foreign Key Mappings

| Source Table | Source Field | Target Table | Target Field | Relationship |
|-------------|-------------|--------------|--------------|--------------|
| PLATFORMS | id | PRODUCT_LISTINGS | platform_id | One-to-Many |
| PRODUCTS | id | PRODUCT_LISTINGS | product_id | One-to-Many |
| PRODUCT_LISTINGS | id | PRICE_HISTORY | product_listing_id | One-to-Many |
| USERS | id | TRANSACTIONS | user_id | One-to-Many |
| USERS | id | USER_WATCHLIST | user_id | One-to-Many |
| PRODUCTS | id | USER_WATCHLIST | product_id | One-to-Many |
| PRODUCTS | id | TRANSACTIONS | product_id | One-to-Many (nullable) |
| PLATFORMS | id | TRANSACTIONS | platform_id | One-to-Many (nullable) |
| SUBSCRIPTION_PLANS | id | TRANSACTIONS | plan_id | One-to-Many (nullable) |

### Critical Index Connections

1. **Product Search**: `products.fingerprint` → `product_listings.variant_fingerprint` (cross-platform matching)
2. **Price Updates**: `product_listings.next_scrape_at` → scheduled jobs
3. **User Activity**: `users.last_login` → gamification streak calculations
4. **Revenue Tracking**: `transactions.type` + `transactions.status` → revenue analytics
5. **Scraping Priority**: `product_listings.scrape_priority` + `product_listings.last_scraped` → job queue

---

## Data Flow Summary

### Core Entities
- **Products**: Master catalog with deduplicated product information
- **Platforms**: E-commerce sites (Amazon, Flipkart, etc.) with scraper configurations
- **Listings**: Platform-specific product instances with live pricing
- **Users**: Firebase-authenticated users with subscriptions and behavior tracking
- **Transactions**: All monetary events (payments, affiliate revenue)

### Key Data Flows
1. **Scraping**: Platforms → Listings → Price History
2. **Matching**: Listings → Products (via fingerprinting)
3. **Commerce**: Users → Transactions → Subscription Plans
4. **Engagement**: Users → Watchlist → Products
5. **Analytics**: All tables → System Logs (daily aggregation)

### Excluded Tables
- **Notifications**: User alert history (excluded per request)
- **Promotions**: Brand campaign management (excluded per request)

---

## Database Normalization Analysis

### Normalization Forms Overview

| Normalization Form | Definition | Status |
|-------------------|------------|--------|
| **1NF (First Normal Form)** | All attributes are atomic, no repeating groups | ✅ All tables compliant |
| **2NF (Second Normal Form)** | 1NF + no partial dependencies (all non-key attributes depend on entire PK) | ✅ All tables compliant |
| **3NF (Third Normal Form)** | 2NF + no transitive dependencies (non-key attributes depend only on PK) | ⚠️ Intentional violations for performance |
| **BCNF (Boyce-Codd Normal Form)** | 3NF + every determinant is a candidate key | ⚠️ Intentional violations |

---

### Table-by-Table Normalization Analysis

#### 1. PLATFORMS Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key |
| name | ✅ | id | Atomic string |
| base_url | ✅ | id | Atomic string |
| affiliate_tag | ✅ | id | Atomic string |
| selectors | ✅ | id | JSONB (PostgreSQL feature - treated as atomic) |
| selector_history | ✅ | id | JSONB array (atomic at DB level) |
| healing_stats | ✅ | id | JSONB (atomic at DB level) |

**Rationale**: All fields are atomic. JSONB fields are treated as single values by PostgreSQL. No partial or transitive dependencies.

---

#### 2. PRODUCTS Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key (UUID) |
| fingerprint | ✅ | id | MD5 hash - atomic |
| variant_fingerprint | ✅ | id | MD5 hash - atomic |
| base_fingerprint | ✅ | id | MD5 hash - atomic |
| variant_type | ✅ | id | Atomic string |
| storage_gb | ✅ | id | Atomic integer |
| color | ✅ | id | Atomic string |
| condition | ✅ | id | Atomic string |
| title | ✅ | id | Atomic string |
| brand | ✅ | id | Atomic string |
| category | ✅ | id | Atomic string |
| specifications | ✅ | id | JSONB (atomic at DB level) |
| brand_confidence | ✅ | id | Float - depends on product |
| ai_metadata | ✅ | id | JSONB (atomic at DB level) |
| stats | ✅ | id | JSONB (atomic at DB level) |

**Rationale**: 
- All fields atomic
- No partial dependencies (single-column PK)
- No transitive dependencies (all non-key attributes directly depend on product_id)
- JSONB fields used for flexibility (specifications, stats) - acceptable in PostgreSQL

---

#### 3. PRODUCT_LISTINGS Table
**Normalization Level**: 2NF (Intentional 3NF Violation for Performance)

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key (UUID) |
| product_id | ✅ | id | FK to PRODUCTS |
| platform_id | ✅ | id | FK to PLATFORMS |
| external_id | ✅ | id | Platform's product ID |
| current_price | ✅ | id | Atomic float |
| discount_percent | ✅ | id, current_price, original_price | ⚠️ **Transitive dependency** |
| price_history | ✅ | id | JSONB array (120-day history) |
| rating | ✅ | id | Atomic float |
| review_summary | ✅ | id | JSONB (atomic at DB level) |
| last_scraped | ✅ | id | Atomic datetime |

**3NF Violation**: 
- `discount_percent` can be derived from `current_price` and `original_price`
- **Justification**: Calculated field stored for query performance (avoid division in every SELECT)

**Recommendation**: Keep as-is for performance. This is an acceptable denormalization.

---

#### 4. PRICE_HISTORY Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key |
| product_listing_id | ✅ | id | FK to PRODUCT_LISTINGS |
| price | ✅ | id | Atomic numeric |
| in_stock | ✅ | id | Atomic boolean |
| recorded_at | ✅ | id | Atomic datetime |

**Rationale**: Perfect 3NF compliance. All attributes atomic, no partial or transitive dependencies.

---

#### 5. USERS Table
**Normalization Level**: 2NF (Multiple Intentional 3NF Violations)

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key (UUID) |
| firebase_uid | ✅ | id | External auth ID |
| email | ✅ | id | Atomic string |
| plan | ✅ | id | ⚠️ **Should reference SUBSCRIPTION_PLANS** |
| plan_expires_at | ✅ | id, plan | ⚠️ **Transitive dependency** |
| usage_stats | ✅ | id | JSONB (atomic at DB level) |
| watchlist | ✅ | id | JSONB array (denormalized) |
| streak_data | ✅ | id | JSONB (atomic at DB level) |

**3NF Violations**:
1. `plan` should reference `SUBSCRIPTION_PLANS.id` instead of storing string
2. `plan_expires_at` depends on `plan`, not directly on `user_id`
3. `watchlist` is denormalized (should be in USER_WATCHLIST table only)

**Justification**:
- `plan` as string allows quick checks without JOIN
- `watchlist` denormalized for fast read access (user's watchlist is frequently accessed)
- Performance trade-off acceptable for read-heavy workload

**Recommendation**: Keep current design for performance. Consider adding FK constraint if data integrity becomes an issue.

---

#### 6. SUBSCRIPTION_PLANS Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key |
| name | ✅ | id | Atomic string (free/pro/premium) |
| price_inr | ✅ | id | Atomic float |
| price_usd | ✅ | id | Atomic float |
| duration_days | ✅ | id | Atomic integer |
| features | ✅ | id | JSONB (atomic at DB level) |

**Rationale**: All fields atomic, no partial or transitive dependencies. JSONB used for flexible feature storage.

---

#### 7. TRANSACTIONS Table
**Normalization Level**: 2NF (Intentional 3NF Violations)

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key (UUID) |
| user_id | ✅ | id | FK to USERS |
| type | ✅ | id | Transaction type |
| platform | ✅ | id | Payment platform |
| razorpay_order_id | ✅ | id, platform | ⚠️ **Conditional dependency** |
| google_order_id | ✅ | id, platform | ⚠️ **Conditional dependency** |
| purchase_token | ✅ | id, platform | ⚠️ **Conditional dependency** |
| amount | ✅ | id | Atomic float |
| commission_earned | ✅ | id, type | ⚠️ **Transitive dependency** |

**3NF Violations**:
1. Payment gateway fields (`razorpay_order_id`, `google_order_id`) conditionally depend on `platform`
2. `commission_earned` depends on `type` (only relevant for affiliate transactions)

**Justification**:
- Single table for all transaction types simplifies querying and reporting
- Conditional fields are nullable, acceptable design pattern
- Performance benefit from avoiding multiple transaction tables

**Alternative Design**: Separate tables for each payment type (Razorpay, Google Play) - rejected for complexity

---

#### 8. USER_WATCHLIST Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key (UUID) |
| user_id | ✅ | id | FK to USERS |
| product_id | ✅ | id | FK to PRODUCTS |
| target_price | ✅ | id, product_id | Atomic float |
| notify | ✅ | id | Atomic boolean |

**Rationale**: Perfect 3NF compliance. Junction table implementing many-to-many relationship between USERS and PRODUCTS.

---

#### 9. SYSTEM_LOGS Table
**Normalization Level**: 2NF (Intentional Denormalization)

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key |
| log_date | ✅ | id | Unique date |
| scraping_summary | ✅ | id | JSONB (aggregated data) |
| analytics | ✅ | id | JSONB (aggregated data) |
| ml_processing | ✅ | id | JSONB (aggregated data) |

**3NF Violation**: Contains aggregated data that could be derived from other tables

**Justification**: 
- Pre-aggregated for analytics performance
- Avoid expensive GROUP BY queries
- Daily aggregation is acceptable for logs

**Recommendation**: Keep as-is for analytics performance.

---

#### 10. APP_CONFIG Table
**Normalization Level**: 3NF Compliant (EAV Pattern)

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| key | ✅ | - | Primary Key |
| value | ✅ | key | Atomic text |
| value_type | ✅ | key | Atomic string |
| description | ✅ | key | Atomic text |

**Rationale**: Entity-Attribute-Value pattern. All fields atomic. No transitive dependencies.

**Trade-off**: EAV pattern makes schema flexible but complicates querying. Acceptable for configuration data.

---

#### 11. STREAK_MILESTONES Table
**Normalization Level**: 3NF Compliant

| Field | Atomic? | Depends On | Notes |
|-------|---------|------------|-------|
| id | ✅ | - | Primary Key |
| streak_days | ✅ | id | Atomic integer (unique) |
| reward_type | ✅ | id | Atomic string |
| reward_value | ✅ | id | Atomic integer |

**Rationale**: Perfect 3NF compliance. Configuration table for gamification rewards.

---

### Overall Normalization Summary

| Table | 1NF | 2NF | 3NF | Notes |
|-------|-----|-----|-----|-------|
| PLATFORMS | ✅ | ✅ | ✅ | Fully normalized |
| PRODUCTS | ✅ | ✅ | ✅ | Fully normalized |
| PRODUCT_LISTINGS | ✅ | ✅ | ⚠️ | `discount_percent` derived field |
| PRICE_HISTORY | ✅ | ✅ | ✅ | Fully normalized |
| USERS | ✅ | ✅ | ⚠️ | Denormalized `watchlist`, `plan` as string |
| SUBSCRIPTION_PLANS | ✅ | ✅ | ✅ | Fully normalized |
| TRANSACTIONS | ✅ | ✅ | ⚠️ | Conditional payment fields |
| USER_WATCHLIST | ✅ | ✅ | ✅ | Fully normalized |
| SYSTEM_LOGS | ✅ | ✅ | ⚠️ | Aggregated data (intentional) |
| APP_CONFIG | ✅ | ✅ | ✅ | EAV pattern (acceptable) |
| STREAK_MILESTONES | ✅ | ✅ | ✅ | Fully normalized |

### Design Decisions & Trade-offs

#### Intentional Denormalizations
1. **PRODUCT_LISTINGS.discount_percent**: Stored to avoid calculation in queries
2. **USERS.watchlist**: Denormalized for fast read access (frequently accessed)
3. **USERS.plan**: String instead of FK for quick plan checks
4. **TRANSACTIONS**: Single table for all payment types (simplicity over normalization)
5. **SYSTEM_LOGS**: Pre-aggregated data for analytics performance

#### JSONB Usage
PostgreSQL JSONB columns are treated as atomic values at the database level, maintaining 1NF compliance while providing schema flexibility:
- `specifications` in PRODUCTS
- `stats` in PRODUCTS
- `usage_stats` in USERS
- `streak_data` in USERS
- `features` in SUBSCRIPTION_PLANS

### Recommendations

**Keep Current Design** because:
- Performance gains from denormalization outweigh normalization benefits
- JSONB provides flexibility without breaking 1NF
- Read-heavy workload benefits from reduced JOINs
- PostgreSQL can handle the current schema efficiently

**Future Considerations**:
- Add FK constraint for `USERS.plan` → `SUBSCRIPTION_PLANS.id` if data integrity issues arise
- Consider materialized views for complex analytics queries
- Monitor query performance and add indexes as needed
