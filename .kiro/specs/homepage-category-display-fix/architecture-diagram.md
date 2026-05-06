# Architecture Diagram - Category Display Fix

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      HomeScreenV2.jsx                            │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Category Sections (Mobiles, Laptops, etc.)            │    │
│  │  - Shows 8-12 products in horizontal scroll            │    │
│  │  - "See All →" button on each section                  │    │
│  └────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              │ (Tap "See All")                   │
│                              ▼                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │         handleViewAllCategory()                         │    │
│  │  - Passes category metadata                             │    │
│  │  - Navigates to CategoryProductsScreen                  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  CategoryProductsScreen.jsx                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Header: [← Back] [📱 Mobiles]                          │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Sort Options:                                          │    │
│  │  [Relevance] [Discount] [Price ↑] [Price ↓] [Newest]   │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Product Count: "45 products found"                     │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Product List (Vertical Scroll):                        │    │
│  │  ┌──────────────────────────────────────────────┐      │    │
│  │  │ [Image] Product Title                        │      │    │
│  │  │         ₹12,999  ₹15,999  -19%               │      │    │
│  │  │         [Amazon] [2 platforms]               │      │    │
│  │  └──────────────────────────────────────────────┘      │    │
│  │  ┌──────────────────────────────────────────────┐      │    │
│  │  │ [Image] Another Product                      │      │    │
│  │  │         ₹8,499   ₹9,999   -15%               │      │    │
│  │  │         [Flipkart] [3 platforms]             │      │    │
│  │  └──────────────────────────────────────────────┘      │    │
│  │  ...                                                    │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ (On Mount / Pull-to-Refresh)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       homeApi.js                                 │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  getCategoryProducts(categoryId)                        │    │
│  │  - Makes API call to backend                            │    │
│  │  - Returns formatted product list                       │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP GET
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND API LAYER                             │
│                  backend/app/api/v1/home.py                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  GET /api/v1/home/category/{category_id}               │    │
│  │  - Validates category_id                                │    │
│  │  - Maps category to keywords                            │    │
│  │  - Calls QueryService                                   │    │
│  │  - Formats response                                     │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   DATABASE QUERY LAYER                           │
│               backend/app/services/queries.py                    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  search_products_by_keywords(keywords, limit)           │    │
│  │  - Builds OR conditions for keywords                    │    │
│  │  - Searches: title, category, subcategory, essence      │    │
│  │  - Orders by created_at DESC                            │    │
│  │  - Returns Product objects                              │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE                                 │
│                    PostgreSQL / SQLite                           │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Products Table                                         │    │
│  │  - id, title, category, subcategory                     │    │
│  │  - ai_generated_essence, created_at                     │    │
│  │  - image_url, best_price, discount_percentage           │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  ProductListings Table                                  │    │
│  │  - product_id, platform, current_price                  │    │
│  │  - original_price, discount_percent                     │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Interaction Flow
```
User taps "See All" 
  → HomeScreenV2.handleViewAllCategory()
  → navigation.navigate('CategoryProducts', { categoryId, ... })
  → CategoryProductsScreen mounts
  → fetchCategoryProducts()
  → homeAPI.getCategoryProducts()
```

### 2. API Request Flow
```
Frontend: homeAPI.getCategoryProducts(categoryId)
  → HTTP GET /api/v1/home/category/{categoryId}
  → Backend: get_category_products(category_id)
  → Map category_id to keywords
  → QueryService.search_products_by_keywords(keywords)
```

### 3. Database Query Flow
```
QueryService.search_products_by_keywords()
  → Build OR conditions for keywords
  → SELECT * FROM products WHERE
      LOWER(title) LIKE '%keyword%' OR
      LOWER(category) LIKE '%keyword%' OR
      LOWER(subcategory) LIKE '%keyword%' OR
      LOWER(ai_generated_essence) LIKE '%keyword%'
  → ORDER BY created_at DESC
  → LIMIT 100
  → Return Product objects
```

### 4. Response Flow
```
Database returns Product objects
  → QueryService returns to API endpoint
  → API endpoint formats as TrendingProductResponse
  → Returns JSON to frontend
  → homeAPI parses response
  → CategoryProductsScreen updates state
  → UI renders product list
```

## Component Hierarchy

```
App
└── Navigation
    └── HomeStack
        ├── HomeScreenV2
        │   ├── BannerCarousel
        │   ├── QuickCategories
        │   └── ProductSection (multiple)
        │       ├── MiniProductCard (multiple)
        │       └── "See All →" button
        │
        └── CategoryProductsScreen ← NEW
            ├── Header (with back button)
            ├── Sort Options
            ├── Product Count
            └── FlatList
                └── ProductCard (multiple)
```

## State Management

### CategoryProductsScreen State
```javascript
{
  products: [],           // Array of products
  loading: true,          // Initial load state
  refreshing: false,      // Pull-to-refresh state
  sortBy: 'relevance'     // Current sort option
}
```

### Navigation Params
```javascript
{
  categoryId: 'laptops',
  categoryTitle: 'Laptops',
  categoryEmoji: '💻',
  categoryQuery: 'laptop',
  categoryKeywords: ['laptop', 'notebook', 'macbook', ...]
}
```

## Category Keyword Mapping

```
Category ID          Keywords
───────────────────────────────────────────────────────────
mobiles          →   phone, smartphone, iphone, samsung, ...
tablets          →   ipad, tablet, tab
laptops          →   laptop, notebook, macbook, chromebook, ...
mobile_accessories → cover, case, charger, earbuds, ...
laptop_accessories → laptop bag, mouse, keyboard, dock, ...
fashion          →   shirt, jeans, dress, shoes, watch, ...
home_kitchen     →   mixer, kitchen, cookware, furniture, ...
books            →   book, novel, author, bestseller, ...
```

## Error Handling

```
User Action
    ↓
Try: API Call
    ↓
Success? → Display Products
    ↓
Failure? → Show Error State
    ↓
User: Pull to Refresh
    ↓
Retry API Call
```

## Performance Optimizations

1. **Memoization**: useMemo for sorted products
2. **Callbacks**: useCallback for event handlers
3. **FlatList**: Efficient list rendering
4. **Image Caching**: expo-image with caching
5. **Debouncing**: Sort operations are instant (no debounce needed)
6. **Pagination**: Future enhancement (currently loads all)

## Security

1. **Authentication**: All API calls require valid user token
2. **Input Validation**: Category ID validated on backend
3. **SQL Injection**: Protected by SQLAlchemy ORM
4. **Rate Limiting**: Backend rate limiting (if configured)
5. **HTTPS**: All API calls over HTTPS
