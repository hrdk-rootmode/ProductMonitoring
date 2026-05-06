# Testing Checklist - Category Display Fix

## Backend Testing

### API Endpoint Tests
- [ ] Test `/api/v1/home/category/mobiles` returns mobile products
- [ ] Test `/api/v1/home/category/laptops` returns laptop products
- [ ] Test `/api/v1/home/category/tablets` returns tablet products
- [ ] Test `/api/v1/home/category/mobile_accessories` returns accessories
- [ ] Test `/api/v1/home/category/laptop_accessories` returns accessories
- [ ] Test `/api/v1/home/category/fashion` returns fashion items
- [ ] Test `/api/v1/home/category/home_kitchen` returns home items
- [ ] Test `/api/v1/home/category/books` returns books
- [ ] Test invalid category ID returns empty array
- [ ] Test limit parameter works correctly
- [ ] Test authentication is required

### Database Query Tests
- [ ] Test `search_products_by_keywords()` with single keyword
- [ ] Test `search_products_by_keywords()` with multiple keywords
- [ ] Test keyword matching in title field
- [ ] Test keyword matching in category field
- [ ] Test keyword matching in subcategory field
- [ ] Test keyword matching in ai_generated_essence field
- [ ] Test empty keywords returns empty array
- [ ] Test limit parameter works correctly
- [ ] Test results are sorted by created_at desc

### Data Quality Tests
- [ ] Verify laptops don't appear in mobiles category
- [ ] Verify mobile accessories don't appear in laptop accessories
- [ ] Verify fashion items are properly categorized
- [ ] Verify books are properly categorized
- [ ] Check for duplicate products in results
- [ ] Verify platform_count is accurate
- [ ] Verify discount_percentage is calculated correctly
- [ ] Verify best_price is the lowest price

## Frontend Testing

### Navigation Tests
- [ ] Home screen loads correctly
- [ ] "See All →" button appears on category sections
- [ ] Tapping "See All" navigates to CategoryProductsScreen
- [ ] Category title and emoji display correctly
- [ ] Back button returns to home screen
- [ ] Product tap navigates to ProductDetail screen
- [ ] Navigation stack maintains proper history

### CategoryProductsScreen Tests
- [ ] Screen loads with loading indicator
- [ ] Products display after loading
- [ ] Product count shows correctly (e.g., "45 products found")
- [ ] Product cards display all information:
  - [ ] Product image
  - [ ] Product title
  - [ ] Price
  - [ ] Original price (if available)
  - [ ] Discount badge
  - [ ] Platform badge
  - [ ] Platform count badge
- [ ] Empty state shows when no products
- [ ] Error handling works correctly

### Sort Functionality Tests
- [ ] Default sort is "Relevance"
- [ ] "Discount" sort shows highest discounts first
- [ ] "Price: Low to High" sort works correctly
- [ ] "Price: High to Low" sort works correctly
- [ ] "Newest" sort shows recent products first
- [ ] Active sort option is highlighted
- [ ] Sort persists during scroll
- [ ] Product count updates after sort

### Pull-to-Refresh Tests
- [ ] Pull down gesture triggers refresh
- [ ] Loading indicator shows during refresh
- [ ] Products update after refresh
- [ ] Sort selection persists after refresh
- [ ] Error handling during refresh

### UI/UX Tests
- [ ] Header displays correctly
- [ ] Back button is visible and functional
- [ ] Sort options are readable and tappable
- [ ] Product cards have proper spacing
- [ ] Scroll is smooth
- [ ] Loading states are clear
- [ ] Empty states are informative
- [ ] Theme colors apply correctly
- [ ] Safe area insets work on notched devices

### Performance Tests
- [ ] Screen loads within 2 seconds
- [ ] Scroll is smooth with 100+ products
- [ ] Images load progressively
- [ ] No memory leaks during navigation
- [ ] Pull-to-refresh is responsive
- [ ] Sort operations are instant

## Integration Tests

### End-to-End Flow
- [ ] User opens app
- [ ] User scrolls to "Laptops" section
- [ ] User taps "See All →"
- [ ] CategoryProductsScreen opens with laptops
- [ ] User sorts by "Discount"
- [ ] Products reorder correctly
- [ ] User taps a product
- [ ] ProductDetail screen opens
- [ ] User goes back to category screen
- [ ] User goes back to home screen
- [ ] State is preserved correctly

### Cross-Category Tests
- [ ] Test flow for all 8 categories
- [ ] Verify each category shows correct products
- [ ] Verify no product appears in wrong category
- [ ] Verify product counts are accurate
- [ ] Verify sort works in all categories

### Edge Cases
- [ ] Category with 0 products
- [ ] Category with 1 product
- [ ] Category with 100+ products
- [ ] Products with missing images
- [ ] Products with missing prices
- [ ] Products with no discount
- [ ] Products with 100% discount
- [ ] Very long product titles
- [ ] Network timeout during load
- [ ] Network error during refresh
- [ ] Rapid navigation (back/forward)
- [ ] Rapid sort changes

## Regression Tests

### Existing Functionality
- [ ] Home screen still works as before
- [ ] Trending section still works
- [ ] New Arrivals section still works
- [ ] Cross-Platform section still works
- [ ] Best Deals section still works
- [ ] Budget Picks section still works
- [ ] Search functionality still works
- [ ] Product detail screen still works
- [ ] Watchlist functionality still works
- [ ] User profile still works

## Device Testing

### iOS
- [ ] iPhone SE (small screen)
- [ ] iPhone 12/13 (standard)
- [ ] iPhone 14 Pro Max (large screen)
- [ ] iPad (tablet)

### Android
- [ ] Small phone (5.5" screen)
- [ ] Standard phone (6.1" screen)
- [ ] Large phone (6.7" screen)
- [ ] Tablet (10" screen)

## Accessibility Tests
- [ ] Screen reader announces category name
- [ ] Sort buttons are accessible
- [ ] Product cards are accessible
- [ ] Back button is accessible
- [ ] Touch targets are at least 44x44 points
- [ ] Color contrast meets WCAG standards

## Performance Benchmarks
- [ ] API response time < 500ms
- [ ] Screen load time < 2s
- [ ] Sort operation < 100ms
- [ ] Scroll FPS > 55
- [ ] Memory usage < 150MB
- [ ] Network payload < 500KB per request

## Sign-off
- [ ] All critical tests passed
- [ ] All high-priority tests passed
- [ ] Known issues documented
- [ ] Ready for production deployment
