# Entity-Relationship Diagram - DealHunt

## Entity-Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                            DEALHUNT ENTITY-RELATIONSHIP DIAGRAM                                               │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│     USERS        │
├──────────────────┤
│ PK  id           │
│     email        │
│     display_name │
│     password_hash│
│     plan         │
│     referral_code│
│     created_at   │
│     updated_at   │
│     last_active  │
└────────┬─────────┘
         │
         │ 1
         │
         │
    ┌────┴────┐
    │         │
    │ N       │ 1
    │         │
┌───▼──────┐  │  N       ┌──────────────────┐
│ WATCHLIST │──┼──────────│    PRODUCTS      │
├───────────┤  │          ├──────────────────┤
│ PK id     │  │          │ PK  id           │
│ FK user_id│  │          │     title         │
│ FK product│  │          │     url           │
│     added_at│  │          │     platform      │
└───────────┘  │          │     price         │
               │          │     original_price │
               │          │     image_url     │
               │          │     category      │
               │          │     subcategory   │
               │          │     rating         │
               │          │     availability   │
               │          │     created_at     │
               │          │     updated_at     │
               │          └──────────────────┘
               │
               │
┌──────────────▼──────────────────┐
│       SEARCH_HISTORY            │
├─────────────────────────────────┤
│ PK  id                          │
│ FK  user_id                     │
│     query                       │
│     filters                     │
│     results_count               │
│     search_time_ms              │
│     created_at                  │
└─────────────────────────────────┘

┌──────────────────┐
│   SUBSCRIPTIONS  │
├──────────────────┤
│ PK  id           │
│ FK  user_id      │
│     plan_type    │
│     duration_months│
│     amount       │
│     status       │
│     expires_at   │
│     payment_method│
│     created_at   │
└────────┬─────────┘
         │
         │ 1
         │
         │ N
         │
┌────────▼────────┐
│  TRANSACTIONS   │
├─────────────────┤
│ PK  id          │
│ FK  subscription_id│
│     transaction_id│
│     amount      │
│     currency    │
│     status      │
│     platform    │
│     created_at  │
└─────────────────┘

┌──────────────────┐
│     STREAKS      │
├──────────────────┤
│ PK  id           │
│ FK  user_id      │
│     current_streak│
│     longest_streak│
│     last_check_in│
│     streak_freeze│
│     total_check_ins│
│     created_at   │
└──────────────────┘

┌──────────────────┐
│   REFERRALS      │
├──────────────────┤
│ PK  id           │
│ FK  referrer_id  │
│ FK  referred_user_id│
│     referral_code│
│     bonus_awarded│
│     created_at   │
└──────────────────┘

┌──────────────────┐
│   USAGE_STATS    │
├──────────────────┤
│ PK  id           │
│ FK  user_id      │
│     searches_today│
│     bonus_searches│
│     last_reset   │
│     created_at   │
└──────────────────┘

┌──────────────────┐
│   PLANS          │
├──────────────────┤
│ PK  id           │
│     name         │
│     searches_per_day│
│     watchlist_limit│
│     price_monthly│
│     price_yearly │
│     features     │
└──────────────────┘

┌──────────────────┐
│   CATEGORIES     │
├──────────────────┤
│ PK  id           │
│     name         │
│     emoji        │
│     query        │
│     keywords     │
│     accent_color │
└──────────────────┘
```

## Relationships

### 1. USERS → WATCHLIST (One-to-Many)
- **Relationship**: One user can have many watchlist items
- **Foreign Key**: `user_id` in WATCHLIST references `id` in USERS
- **Cardinality**: 1:N

### 2. PRODUCTS → WATCHLIST (One-to-Many)
- **Relationship**: One product can be in many users' watchlists
- **Foreign Key**: `product_id` in WATCHLIST references `id` in PRODUCTS
- **Cardinality**: 1:N

### 3. USERS → SEARCH_HISTORY (One-to-Many)
- **Relationship**: One user can have many search history entries
- **Foreign Key**: `user_id` in SEARCH_HISTORY references `id` in USERS
- **Cardinality**: 1:N

### 4. USERS → SUBSCRIPTIONS (One-to-Many)
- **Relationship**: One user can have multiple subscriptions over time
- **Foreign Key**: `user_id` in SUBSCRIPTIONS references `id` in USERS
- **Cardinality**: 1:N

### 5. SUBSCRIPTIONS → TRANSACTIONS (One-to-Many)
- **Relationship**: One subscription can have multiple transactions (renewals, upgrades)
- **Foreign Key**: `subscription_id` in TRANSACTIONS references `id` in SUBSCRIPTIONS
- **Cardinality**: 1:N

### 6. USERS → STREAKS (One-to-One)
- **Relationship**: One user has one streak record
- **Foreign Key**: `user_id` in STREAKS references `id` in USERS
- **Cardinality**: 1:1

### 7. USERS → REFERRALS (One-to-Many as Referrer)
- **Relationship**: One user can refer many other users
- **Foreign Key**: `referrer_id` in REFERRALS references `id` in USERS
- **Cardinality**: 1:N

### 8. USERS → REFERRALS (One-to-One as Referred User)
- **Relationship**: One user can be referred by one referrer
- **Foreign Key**: `referred_user_id` in REFERRALS references `id` in USERS
- **Cardinality**: 1:1

### 9. USERS → USAGE_STATS (One-to-One)
- **Relationship**: One user has one usage stats record
- **Foreign Key**: `user_id` in USAGE_STATS references `id` in USERS
- **Cardinality**: 1:1

### 10. USERS → PLANS (Many-to-One)
- **Relationship**: Many users can subscribe to one plan
- **Foreign Key**: `plan` in USERS references `id` in PLANS
- **Cardinality**: N:1

### 11. PRODUCTS → CATEGORIES (Many-to-One)
- **Relationship**: Many products belong to one category
- **Foreign Key**: `category` in PRODUCTS references `id` in CATEGORIES
- **Cardinality**: N:1

## Table Descriptions

### USERS
Stores user account information including authentication, subscription plan, and referral code.

### PRODUCTS
Stores product information scraped from various platforms (Amazon, Flipkart) with pricing and availability.

### WATCHLIST
Tracks products that users have added to their watchlist for price monitoring.

### SEARCH_HISTORY
Records all search queries made by users with filters and results count.

### SUBSCRIPTIONS
Stores subscription details including plan type, duration, and expiry information.

### TRANSACTIONS
Records payment transactions linked to subscriptions with status and platform information.

### STREAKS
Tracks user streak information including current streak, longest streak, and check-in history.

### REFERRALS
Stores referral relationships between users and tracks bonus awards.

### USAGE_STATS
Tracks daily search usage and bonus searches for each user.

### PLANS
Defines subscription plans with features, pricing, and limits.

### CATEGORIES
Defines product categories with associated queries and display information.

## Notes

- **PK** = Primary Key
- **FK** = Foreign Key
- The system uses PostgreSQL as the database
- Cascade delete is enabled on foreign key relationships
- Indexes are created on frequently queried columns (user_id, product_id, email)
- Timestamp fields use UTC timezone
