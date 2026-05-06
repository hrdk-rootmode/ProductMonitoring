# Entity-Relationship Diagram
## DealHunt Application Database Schema

---

## Legend

| Symbol | Meaning |
|--------|---------|
| **<u>column_name</u>** | Primary Key (PK) - Underlined |
| *column_name* | Foreign Key (FK) - Italic |
| ◆ | Relationship (Diamond) |
| 1 | One side of relationship |
| N | Many side of relationship |
| -- | Solid line (Mandatory relationship) |
| .. | Dashed line (Optional relationship) |

---

## Entities and Relationships

### 1. USERS ◆ PRODUCT_LISTINGS
**Relationship:** User creates/view listings
**Cardinality:** 1:N (One user can view many listings)

```
┌─────────────────────────────────────┐
│            USERS                    │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ firebase_uid (String)               │
│ email (String)                      │
│ display_name (String)               │
│ plan (String)                       │
│ watchlist (JSONB)                   │
│ streak_data (JSONB)                 │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ creates/views
              │
              │ N
              │
┌─────────────────────────────────────┐
│       PRODUCT_LISTINGS              │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ *product_id (UUID)                  │ FK → PRODUCTS
│ *platform_id (Integer)              │ FK → PLATFORMS
│ current_price (Float)               │
│ original_price (Float)              │
│ price_history_json (JSONB)          │
│ last_scraped (DateTime)             │
└─────────────────────────────────────┘
```

---

### 2. PRODUCTS ◆ PRODUCT_LISTINGS
**Relationship:** Product has many listings across platforms
**Cardinality:** 1:N (One product can have many listings)

```
┌─────────────────────────────────────┐
│            PRODUCTS                 │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ fingerprint (String)                │
│ variant_fingerprint (String)        │
│ title (String)                      │
│ brand (String)                      │
│ category (String)                   │
│ specifications (JSONB)              │
│ ai_metadata (JSONB)                 │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ has
              │
              │ N
              │
┌─────────────────────────────────────┐
│       PRODUCT_LISTINGS              │
│ (already defined above)             │
└─────────────────────────────────────┘
```

---

### 3. PLATFORMS ◆ PRODUCT_LISTINGS
**Relationship:** Platform hosts many listings
**Cardinality:** 1:N (One platform can have many listings)

```
┌─────────────────────────────────────┐
│           PLATFORMS                 │
├─────────────────────────────────────┤
│ <u>id</u> (Integer)                 │ PK
│ name (String)                       │
│ base_url (String)                   │
│ selectors (JSONB)                   │
│ selector_history (JSONB)            │
│ is_active (Boolean)                 │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ hosts
              │
              │ N
              │
┌─────────────────────────────────────┐
│       PRODUCT_LISTINGS              │
│ (already defined above)             │
└─────────────────────────────────────┘
```

---

### 4. PRODUCT_LISTINGS ◆ PRICE_HISTORY
**Relationship:** Listing has many price history records
**Cardinality:** 1:N (One listing can have many price records)

```
┌─────────────────────────────────────┐
│       PRODUCT_LISTINGS              │
│ (already defined above)             │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ tracks
              │
              │ N
              │
┌─────────────────────────────────────┐
│          PRICE_HISTORY              │
├─────────────────────────────────────┤
│ <u>id</u> (Integer)                 │ PK
│ *product_listing_id (UUID)          │ FK → PRODUCT_LISTINGS
│ price (Numeric)                     │
│ in_stock (Boolean)                  │
│ recorded_at (DateTime)              │
└─────────────────────────────────────┘
```

---

### 5. USERS ◆ USER_WATCHLIST
**Relationship:** User has many watchlist items
**Cardinality:** 1:N (One user can watch many products)

```
┌─────────────────────────────────────┐
│            USERS                    │
│ (already defined above)             │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ maintains
              │
              │ N
              │
┌─────────────────────────────────────┐
│         USER_WATCHLIST              │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ *user_id (UUID)                     │ FK → USERS
│ *product_id (UUID)                  │ FK → PRODUCTS
│ target_price (Float)                │
│ notify (Boolean)                    │
│ created_at (DateTime)               │
└─────────────────────────────────────┘
```

---

### 6. USERS ◆ TRANSACTIONS
**Relationship:** User makes many transactions
**Cardinality:** 1:N (One user can have many transactions)

```
┌─────────────────────────────────────┐
│            USERS                    │
│ (already defined above)             │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ performs
              │
              │ N
              │
┌─────────────────────────────────────┐
│          TRANSACTIONS               │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ *user_id (UUID)                     │ FK → USERS
│ type (String)                       │
│ platform (String)                   │
│ *plan_id (Integer)                  │ FK → SUBSCRIPTION_PLANS
│ amount (Float)                      │
│ status (String)                     │
│ razorpay_order_id (String)          │
│ google_order_id (String)            │
│ created_at (DateTime)               │
└─────────────────────────────────────┘
```

---

### 7. SUBSCRIPTION_PLANS ◆ TRANSACTIONS
**Relationship:** Plan is used in many transactions
**Cardinality:** 1:N (One plan can have many transactions)

```
┌─────────────────────────────────────┐
│       SUBSCRIPTION_PLANS            │
├─────────────────────────────────────┤
│ <u>id</u> (Integer)                 │ PK
│ name (String)                       │
│ display_name (String)               │
│ price_inr (Float)                   │
│ duration_days (Integer)             │
│ features (JSONB)                    │
│ is_active (Boolean)                 │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ used_in
              │
              │ N
              │
┌─────────────────────────────────────┐
│          TRANSACTIONS               │
│ (already defined above)             │
└─────────────────────────────────────┘
```

---

### 8. USERS ◆ NOTIFICATIONS
**Relationship:** User receives many notifications
**Cardinality:** 1:N (One user can receive many notifications)

```
┌─────────────────────────────────────┐
│            USERS                    │
│ (already defined above)             │
└─────────────────────────────────────┘
              │
              │ 1
              │
              ◆ receives
              │
              │ N
              │
┌─────────────────────────────────────┐
│         NOTIFICATIONS               │
├─────────────────────────────────────┤
│ <u>id</u> (UUID)                    │ PK
│ *user_id (UUID)                     │ FK → USERS
│ type (String)                       │
│ title (String)                      │
│ message (Text)                      │
│ data (JSONB)                        │
│ is_read (Boolean)                   │
│ created_at (DateTime)               │
└─────────────────────────────────────┘
```

---

### 9. STREAK_MILESTONES (Independent Entity)
**Relationship:** No direct FK relationship (configuration table)
**Usage:** Referenced by user streak_data JSONB field

```
┌─────────────────────────────────────┐
│       STREAK_MILESTONES             │
├─────────────────────────────────────┤
│ <u>id</u> (Integer)                 │ PK
│ streak_days (Integer)               │
│ reward_type (String)                │
│ reward_value (Integer)              │
│ badge_emoji (String)                │
│ badge_name (String)                 │
│ announcement_text (String)          │
│ is_active (Boolean)                 │
└─────────────────────────────────────┘
```

---

### 10. SYSTEM_LOGS (Independent Entity)
**Relationship:** No direct FK relationship (operational logs)

```
┌─────────────────────────────────────┐
│          SYSTEM_LOGS                │
├─────────────────────────────────────┤
│ <u>id</u> (Integer)                 │ PK
│ log_date (Date)                     │
│ scraping_summary (JSONB)            │
│ analytics (JSONB)                   │
│ ml_processing (JSONB)               │
│ archived_to_git (Boolean)           │
└─────────────────────────────────────┘
```

---

## Complete Relationship Summary

| Entity A | Relationship | Entity B | Cardinality |
|----------|-------------|----------|-------------|
| USERS | creates/views | PRODUCT_LISTINGS | 1:N |
| PRODUCTS | has | PRODUCT_LISTINGS | 1:N |
| PLATFORMS | hosts | PRODUCT_LISTINGS | 1:N |
| PRODUCT_LISTINGS | tracks | PRICE_HISTORY | 1:N |
| USERS | maintains | USER_WATCHLIST | 1:N |
| PRODUCTS | watched_in | USER_WATCHLIST | 1:N |
| USERS | performs | TRANSACTIONS | 1:N |
| SUBSCRIPTION_PLANS | used_in | TRANSACTIONS | 1:N |
| USERS | receives | NOTIFICATIONS | 1:N |
| PRODUCTS | referenced_in | PROMOTIONS | 1:N (optional) |

---

## Foreign Key References

| Table | Foreign Key Column | References Table | References Column | On Delete |
|-------|-------------------|------------------|-------------------|-----------|
| PRODUCT_LISTINGS | product_id | PRODUCTS | id | CASCADE |
| PRODUCT_LISTINGS | platform_id | PLATFORMS | id | CASCADE |
| PRICE_HISTORY | product_listing_id | PRODUCT_LISTINGS | id | CASCADE |
| USER_WATCHLIST | user_id | USERS | id | CASCADE |
| USER_WATCHLIST | product_id | PRODUCTS | id | CASCADE |
| TRANSACTIONS | user_id | USERS | id | CASCADE |
| TRANSACTIONS | plan_id | SUBSCRIPTION_PLANS | id | SET NULL |
| TRANSACTIONS | product_id | PRODUCTS | id | SET NULL |
| TRANSACTIONS | platform_id | PLATFORMS | id | SET NULL |
| NOTIFICATIONS | user_id | USERS | id | CASCADE |
| PROMOTIONS | product_id | PRODUCTS | id | SET NULL |

---

## Notes

- **Primary Keys**: Underlined (<u>column_name</u>)
- **Foreign Keys**: Italic (*column_name*)
- **Diamond (◆)**: Represents relationship between entities
- **Solid Line (--)**: Mandatory relationship
- **Dashed Line (..)**: Optional relationship
- **CASCADE**: Child records deleted when parent deleted
- **SET NULL**: Child records set to NULL when parent deleted

---

## Additional Tables (Not in 1st Level DFD)

### APP_CONFIG
- Configuration key-value store for feature flags
- No relationships (independent entity)

### PROMOTIONS
- Brand campaign management
- Optional relationship with PRODUCTS

---

*Generated from backend/app/models.py - All 10+ Tables*
