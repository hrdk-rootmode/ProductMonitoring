# Selector Compare Empty Output Fix - Bugfix Design

## Overview

This bugfix addresses the frequent empty selector and HTML output in the admin dashboard's selector compare flow. The core issues are unreliable HTML fetching, all-or-nothing AI healing that discards partial results, missing selector validation, and insufficient diagnostics. The fix implements:

1. **Robust HTML Fetching**: Retry logic with exponential backoff and multiple wait strategies (domcontentloaded → networkidle → timeout fallback)
2. **Concurrent AI Healing**: Process selector fields concurrently with bounded concurrency, flexible acceptance criteria, and preservation of partial results
3. **Selector Validation**: Validate AI suggestions against fetched HTML using BeautifulSoup to ensure selectors parse and match elements
4. **Comprehensive Diagnostics**: Return detailed diagnostic payload throughout the pipeline (fetch_success, fetch_error, ai_attempted, ai_error, per-field reason codes)
5. **Side-by-Side UI**: Always show DB selector (left) vs Live selector (right) with status chips, bulk apply actions, and auto-refresh after apply

The fix maintains backward compatibility with existing endpoints while adding new diagnostic fields and UI capabilities.

## Glossary

- **Bug_Condition (C)**: The condition that triggers empty selectors - when HTML fetch fails, AI healing discards results, or selectors aren't validated
- **Property (P)**: The desired behavior - reliable HTML fetching, flexible AI healing with validation, comprehensive diagnostics, and clear side-by-side UI
- **Preservation**: Existing endpoint behavior (use_ai=false, include_html=false, normalization, caching, circuit breaker) that must remain unchanged
- **compare_selectors**: The endpoint in `backend/app/api/v1/admin.py` that fetches HTML, runs AI healing, and returns DB vs Live selector comparison
- **apply_selectors**: The endpoint in `backend/app/api/v1/admin.py` that updates DB selectors and returns success summary
- **heal_selector_with_ai**: The function in `backend/app/services/ai/groq_client.py` that calls Groq API to suggest improved selectors
- **Diagnostic Payload**: Top-level fields (fetch_success, fetch_error, html_length, ai_attempted, ai_error) and per-field reason codes (no_ai_suggestion, ai_error, low_confidence, invalid_selector, zero_matches)
- **Selector Validation**: Using BeautifulSoup to parse selector and check if it matches at least one element in fetched HTML
- **Bounded Concurrency**: Processing multiple selector fields concurrently with a maximum limit (e.g., 5 concurrent tasks) to avoid overwhelming the AI API

## Bug Details

### Bug Condition

The bug manifests when the compare endpoint attempts to fetch HTML and heal selectors but returns empty live_selectors and html_content. The system is either failing to fetch HTML reliably, discarding AI suggestions due to strict criteria, or not validating selectors against the DOM.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type CompareRequest with platform, use_ai, include_html
  OUTPUT: boolean
  
  RETURN input.use_ai == true
         AND (htmlFetchFails(input.platform.test_url) 
              OR aiHealingDiscardsResults(input.platform.selectors)
              OR selectorsNotValidated(input.platform.selectors, fetchedHTML))
         AND response.live_selectors is empty or missing fields
END FUNCTION
```

### Examples

- **Example 1**: Compare Amazon selectors with use_ai=true → HTML fetch times out after 30s with domcontentloaded wait → Returns empty html_content and empty live_selectors without diagnostic info
- **Example 2**: Compare Flipkart selectors with use_ai=true → HTML fetches successfully → AI returns 8 suggestions with confidence 0.45-0.48 → All discarded due to 0.5 threshold → Returns empty live_selectors with generic "no_suggestion" status
- **Example 3**: Compare Myntra selectors with use_ai=true → HTML fetches successfully → AI returns selector `.product-title > span` with confidence 0.7 → Selector not validated against HTML → Returns invalid selector that matches zero elements → User applies it and scraper breaks
- **Edge Case**: Compare Nykaa selectors with use_ai=true → HTML fetch fails with network error → No retry attempted → Returns empty html_content without fetch_error diagnostic → User cannot determine if issue is network, timeout, or platform blocking

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Compare endpoint with use_ai=false must continue to return only DB selectors without AI healing
- Compare endpoint with include_html=false must continue to omit html_content while returning html_length and diagnostics
- Selector normalization using _normalize_selector_value must continue to handle string, dict with selector, dict with css, dict with value formats
- Apply endpoint must continue to use flag_modified for JSONB fields and commit updates to database
- AI healing caching with Redis TTL must continue to avoid redundant API calls
- Circuit breaker must continue to block repeated AI calls for platform-field combinations until recovery timeout
- Streamlit UI HTML preview and field inspector must continue to show full HTML structure and match counts
- API client methods must continue to maintain backward compatibility with existing signatures

**Scope:**
All inputs that do NOT involve use_ai=true should be completely unaffected by this fix. This includes:
- Compare requests with use_ai=false (no AI healing attempted)
- Apply requests (database update logic unchanged)
- Cached AI responses (cache lookup and storage unchanged)
- Circuit breaker blocked requests (blocking logic unchanged)

## Hypothesized Root Cause

Based on the bug description, the most likely issues are:

1. **Unreliable HTML Fetching**: The fetch_html_with_playwright function uses a single fetch attempt with only domcontentloaded wait
   - Pages that load slowly or require additional network requests fail
   - No retry logic or exponential backoff
   - No fallback wait strategies (networkidle, timeout)

2. **All-or-Nothing AI Healing**: The heal_selectors_with_ai function uses strict sequential processing and discards partial results
   - Confidence threshold of 0.5 discards many valid suggestions
   - Parse failures discard entire suggestions instead of preserving raw text
   - Sequential processing is slow and doesn't leverage concurrency

3. **Missing Selector Validation**: AI suggestions are not validated against fetched HTML
   - Selectors may be syntactically invalid (unparseable by BeautifulSoup)
   - Selectors may match zero elements in the actual DOM
   - Invalid selectors are returned to UI and potentially applied to DB

4. **Insufficient Diagnostics**: Response lacks detailed diagnostic information
   - No fetch_success, fetch_error, ai_attempted, ai_error fields
   - No per-field reason codes explaining why selectors are empty
   - Generic "no_suggestion" status doesn't distinguish between AI error, low confidence, invalid selector, zero matches

5. **Limited UI Feedback**: Streamlit UI shows empty sections without clear explanations
   - No side-by-side comparison with status chips
   - No bulk apply actions for multiple changed fields
   - No auto-refresh after apply to show updated state

## Correctness Properties

Property 1: Bug Condition - Reliable Selector Comparison with Diagnostics

_For any_ compare request where use_ai=true and the platform has a test_url, the fixed compare_selectors endpoint SHALL implement robust HTML fetching with retry logic, concurrent AI healing with flexible acceptance criteria, selector validation against fetched HTML, and return comprehensive diagnostic payload including fetch_success, fetch_error, html_length, ai_attempted, ai_error, and per-field reason codes (no_ai_suggestion, ai_error, low_confidence, invalid_selector, zero_matches) so that users can understand exactly why selectors are empty or missing.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8**

Property 2: Preservation - Non-AI and Existing Behavior

_For any_ compare request where use_ai=false, or any apply request, or any cached/circuit-breaker-blocked request, the fixed code SHALL produce exactly the same behavior as the original code, preserving selector normalization, database update logic, caching, circuit breaker blocking, HTML preview, field inspector, and API client backward compatibility.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File**: `backend/app/api/v1/admin.py`

**Function**: `compare_selectors`

**Specific Changes**:
1. **Robust HTML Fetching**: Replace single fetch attempt with retry logic
   - Implement exponential backoff (1s, 2s, 4s delays)
   - Try wait strategies in order: domcontentloaded → networkidle → timeout fallback (45s)
   - Capture fetch_success boolean and fetch_error string in diagnostic payload

2. **Diagnostic Payload Structure**: Add top-level diagnostic fields to response
   - `fetch_success: bool` - Whether HTML fetch succeeded
   - `fetch_error: str | None` - Error message if fetch failed
   - `final_url: str` - Final URL after redirects
   - `html_length: int` - Length of fetched HTML
   - `ai_attempted: bool` - Whether AI healing was attempted
   - `ai_error: str | None` - Error message if AI healing failed

3. **Concurrent AI Healing**: Replace sequential processing with concurrent execution
   - Use asyncio.gather with bounded concurrency (max 5 concurrent tasks)
   - Process all selector fields concurrently instead of sequentially
   - Preserve partial results even if some fields fail

4. **Flexible Acceptance Criteria**: Lower confidence threshold and add validation
   - Accept suggestions with confidence >= 0.4 if selector is valid and matches elements
   - Validate selector using BeautifulSoup: parse and check match count > 0
   - Preserve raw AI suggestion text even if parse fails (for debugging)

5. **Per-Field Reason Codes**: Add reason field to each selector comparison
   - `no_ai_suggestion` - AI did not return a suggestion
   - `ai_error` - AI call failed with error
   - `low_confidence` - Confidence below threshold and selector invalid/zero matches
   - `invalid_selector` - Selector failed BeautifulSoup parsing
   - `zero_matches` - Selector parsed but matched zero elements
   - `changed` - Live selector differs from DB selector
   - `unchanged` - Live selector matches DB selector

**File**: `backend/app/services/ai/groq_client.py`

**Function**: `heal_selectors_with_ai`

**Specific Changes**:
1. **Concurrent Processing**: Convert to async function with bounded concurrency
   - Use asyncio.Semaphore(5) to limit concurrent AI calls
   - Process all fields concurrently with asyncio.gather
   - Return results as they complete instead of blocking sequentially

2. **Flexible Result Handling**: Preserve partial results and lower thresholds
   - Accept confidence >= 0.4 instead of 0.5
   - Store raw AI response text even if JSON parse fails
   - Return suggestion with validation metadata (is_valid, match_count)

3. **Selector Validation Function**: Add validate_selector_against_html helper
   - Parse selector with BeautifulSoup to check syntax validity
   - Count matching elements in fetched HTML
   - Return (is_valid: bool, match_count: int, error: str | None)

**File**: `admin_streamlit/api_client.py`

**Function**: `compare_selectors`

**Specific Changes**:
1. **Response Schema Update**: Handle new diagnostic fields in response
   - Parse fetch_success, fetch_error, ai_attempted, ai_error from response
   - Parse per-field reason codes from selector comparisons
   - Maintain backward compatibility with old response format (default values)

**Function**: `apply_selectors`

**Specific Changes**:
1. **Auto-Refresh Support**: Return updated comparison data after apply
   - After successful apply, call compare_selectors again with same parameters
   - Return both apply success summary and refreshed comparison data
   - Include count of updated fields and list of field names in summary

**File**: `admin_streamlit/pages/scraper_testing.py`

**Function**: Selector comparison UI section

**Specific Changes**:
1. **Side-by-Side Layout**: Always render DB selector (left) vs Live selector (right)
   - Use st.columns([1, 1]) for side-by-side layout
   - Left column: DB selector with "Database" header
   - Right column: Live selector with "Live (AI Healed)" header
   - Show empty state with reason text when selector is missing

2. **Status Chips**: Add colored status indicators for each field
   - Green chip: "Changed" - Live differs from DB
   - Gray chip: "Unchanged" - Live matches DB
   - Yellow chip: "No Suggestion" - AI did not suggest
   - Orange chip: "Invalid Selector" - Selector failed parsing
   - Red chip: "Zero Matches" - Selector matched zero elements

3. **Bulk Apply Actions**: Add top-level action buttons
   - "Apply Selected Changed Fields" - Apply checked fields
   - "Apply All Changed Fields" - Apply all changed fields at once
   - Show checkboxes next to each changed field for selection
   - Display confirmation dialog before bulk apply

4. **Diagnostic Display**: Show fetch and AI diagnostics at top of comparison
   - Fetch status: Success/Failed with error message
   - HTML length: Display fetched HTML size
   - AI status: Attempted/Not Attempted with error message
   - Use st.info, st.warning, st.error for appropriate severity

5. **Auto-Refresh After Apply**: Automatically refresh comparison view
   - After successful apply, update session state with refreshed data
   - Show success message with count and list of updated fields
   - Rerun comparison display with updated selectors

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that call compare_selectors with use_ai=true for various platforms and observe failures. Run these tests on the UNFIXED code to observe empty selectors, missing diagnostics, and understand the root cause.

**Test Cases**:
1. **Slow Loading Page Test**: Call compare_selectors for platform with slow-loading test_url (will fail on unfixed code with timeout)
2. **Low Confidence AI Test**: Call compare_selectors for platform where AI returns confidence 0.45-0.48 (will fail on unfixed code with empty live_selectors)
3. **Invalid Selector Test**: Mock AI to return syntactically invalid selector (will fail on unfixed code by returning invalid selector without validation)
4. **Missing Diagnostics Test**: Call compare_selectors and check for fetch_success, fetch_error, ai_attempted, ai_error fields (will fail on unfixed code with missing fields)

**Expected Counterexamples**:
- HTML fetch times out without retry, returns empty html_content
- AI suggestions with confidence 0.45 are discarded, returns empty live_selectors
- Invalid selectors are returned without validation, can be applied to DB
- Response lacks diagnostic fields, impossible to debug failures

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := compare_selectors_fixed(input)
  ASSERT result.fetch_success is boolean
  ASSERT result.html_length > 0 OR result.fetch_error is not None
  ASSERT result.ai_attempted is boolean
  ASSERT result.live_selectors contains validated selectors OR per-field reason codes
  ASSERT all live_selectors have been validated against HTML
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT compare_selectors_original(input) = compare_selectors_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain
- It catches edge cases that manual unit tests might miss
- It provides strong guarantees that behavior is unchanged for all non-buggy inputs

**Test Plan**: Observe behavior on UNFIXED code first for use_ai=false requests, cached requests, and circuit breaker blocked requests, then write property-based tests capturing that behavior.

**Test Cases**:
1. **No AI Preservation**: Observe that compare_selectors with use_ai=false returns only DB selectors on unfixed code, then write test to verify this continues after fix
2. **No HTML Preservation**: Observe that compare_selectors with include_html=false omits html_content on unfixed code, then write test to verify this continues after fix
3. **Normalization Preservation**: Observe that _normalize_selector_value handles all formats correctly on unfixed code, then write test to verify this continues after fix
4. **Apply Preservation**: Observe that apply_selectors updates database correctly on unfixed code, then write test to verify this continues after fix

### Unit Tests

- Test HTML fetch retry logic with exponential backoff and wait strategy fallback
- Test concurrent AI healing with bounded concurrency (max 5 concurrent)
- Test selector validation against HTML (valid/invalid, match count)
- Test per-field reason code assignment (no_ai_suggestion, ai_error, low_confidence, invalid_selector, zero_matches)
- Test diagnostic payload structure (fetch_success, fetch_error, ai_attempted, ai_error)
- Test bulk apply action with multiple selected fields
- Test auto-refresh after apply with success summary

### Property-Based Tests

- Generate random platform configurations and verify compare_selectors returns valid diagnostic payload
- Generate random selector formats and verify normalization continues to work correctly
- Generate random AI responses with varying confidence levels and verify flexible acceptance criteria
- Generate random HTML structures and verify selector validation correctly identifies valid/invalid selectors

### Integration Tests

- Test full compare flow: fetch HTML → heal selectors → validate → return diagnostics
- Test full apply flow: apply selectors → refresh comparison → show success summary
- Test UI flow: display side-by-side comparison → select changed fields → bulk apply → auto-refresh
- Test error scenarios: fetch timeout → retry → fallback → return fetch_error diagnostic
- Test preservation: use_ai=false → no AI healing → return only DB selectors


## Technical Specifications

### Data Structures

#### Diagnostic Payload (Response Schema)

```python
class CompareResponse(BaseModel):
    # Existing fields (preserved)
    db_selectors: Dict[str, Any]
    live_selectors: Dict[str, Any]
    html_content: Optional[str]
    
    # New diagnostic fields
    fetch_success: bool
    fetch_error: Optional[str]
    final_url: str
    html_length: int
    ai_attempted: bool
    ai_error: Optional[str]
    
    # Enhanced selector comparison
    comparisons: Dict[str, SelectorComparison]

class SelectorComparison(BaseModel):
    db_value: Optional[str]
    live_value: Optional[str]
    status: SelectorStatus  # changed, unchanged, no_suggestion, invalid, zero_matches
    reason: Optional[str]  # Human-readable explanation
    confidence: Optional[float]  # AI confidence score
    match_count: Optional[int]  # Number of elements matched in HTML
    
class SelectorStatus(str, Enum):
    CHANGED = "changed"
    UNCHANGED = "unchanged"
    NO_SUGGESTION = "no_suggestion"
    AI_ERROR = "ai_error"
    LOW_CONFIDENCE = "low_confidence"
    INVALID_SELECTOR = "invalid_selector"
    ZERO_MATCHES = "zero_matches"
```

#### Apply Response Schema

```python
class ApplyResponse(BaseModel):
    success: bool
    updated_count: int
    updated_fields: List[str]
    error: Optional[str]
    
    # Auto-refresh data
    refreshed_comparison: Optional[CompareResponse]
```

#### Selector Validation Result

```python
class ValidationResult(BaseModel):
    is_valid: bool
    match_count: int
    error: Optional[str]
    parsed_selector: Optional[str]  # Normalized selector if valid
```

#### AI Healing Result

```python
class HealingResult(BaseModel):
    field_name: str
    suggestion: Optional[str]
    confidence: Optional[float]
    raw_response: Optional[str]  # Preserved even if parse fails
    validation: Optional[ValidationResult]
    error: Optional[str]
```

### API Contracts

#### Compare Selectors Endpoint

**Request:**
```python
POST /api/v1/admin/compare-selectors
{
    "platform": "amazon",
    "use_ai": true,
    "include_html": true
}
```

**Response (Success):**
```python
{
    "fetch_success": true,
    "fetch_error": null,
    "final_url": "https://www.amazon.in/dp/B08L5TNJHG",
    "html_length": 245678,
    "ai_attempted": true,
    "ai_error": null,
    
    "db_selectors": {
        "title": ".product-title",
        "price": "#priceblock_ourprice",
        "image": "#landingImage"
    },
    
    "live_selectors": {
        "title": ".product-title-word-break",
        "price": ".a-price .a-offscreen",
        "image": "#landingImage"
    },
    
    "comparisons": {
        "title": {
            "db_value": ".product-title",
            "live_value": ".product-title-word-break",
            "status": "changed",
            "reason": "AI suggested updated selector with higher confidence",
            "confidence": 0.85,
            "match_count": 1
        },
        "price": {
            "db_value": "#priceblock_ourprice",
            "live_value": ".a-price .a-offscreen",
            "status": "changed",
            "reason": "AI suggested updated selector with higher confidence",
            "confidence": 0.78,
            "match_count": 1
        },
        "image": {
            "db_value": "#landingImage",
            "live_value": "#landingImage",
            "status": "unchanged",
            "reason": "Selector matches DB and validates successfully",
            "confidence": 0.92,
            "match_count": 1
        },
        "rating": {
            "db_value": ".a-icon-star",
            "live_value": null,
            "status": "invalid_selector",
            "reason": "AI suggestion failed BeautifulSoup parsing",
            "confidence": 0.45,
            "match_count": 0
        }
    },
    
    "html_content": "<html>...</html>"  # If include_html=true
}
```

**Response (Fetch Failure):**
```python
{
    "fetch_success": false,
    "fetch_error": "Timeout after 45s with all wait strategies",
    "final_url": "https://www.amazon.in/dp/B08L5TNJHG",
    "html_length": 0,
    "ai_attempted": false,
    "ai_error": null,
    
    "db_selectors": {
        "title": ".product-title",
        "price": "#priceblock_ourprice"
    },
    
    "live_selectors": {},
    
    "comparisons": {
        "title": {
            "db_value": ".product-title",
            "live_value": null,
            "status": "no_suggestion",
            "reason": "HTML fetch failed, AI healing not attempted",
            "confidence": null,
            "match_count": null
        },
        "price": {
            "db_value": "#priceblock_ourprice",
            "live_value": null,
            "status": "no_suggestion",
            "reason": "HTML fetch failed, AI healing not attempted",
            "confidence": null,
            "match_count": null
        }
    },
    
    "html_content": null
}
```

#### Apply Selectors Endpoint

**Request:**
```python
POST /api/v1/admin/apply-selectors
{
    "platform": "amazon",
    "updates": {
        "title": ".product-title-word-break",
        "price": ".a-price .a-offscreen"
    },
    "auto_refresh": true  # New parameter
}
```

**Response:**
```python
{
    "success": true,
    "updated_count": 2,
    "updated_fields": ["title", "price"],
    "error": null,
    
    "refreshed_comparison": {
        // Full CompareResponse with updated selectors
        "fetch_success": true,
        "db_selectors": {
            "title": ".product-title-word-break",  // Updated
            "price": ".a-price .a-offscreen"       // Updated
        },
        "live_selectors": {
            "title": ".product-title-word-break",
            "price": ".a-price .a-offscreen"
        },
        "comparisons": {
            "title": {
                "status": "unchanged",  // Now unchanged after apply
                "reason": "Selector matches DB and validates successfully"
            },
            "price": {
                "status": "unchanged",  // Now unchanged after apply
                "reason": "Selector matches DB and validates successfully"
            }
        }
    }
}
```

### Implementation Details

#### HTML Fetching with Retry Logic

```python
async def fetch_html_with_retry(url: str, max_retries: int = 3) -> Tuple[bool, Optional[str], Optional[str], str]:
    """
    Fetch HTML with exponential backoff and multiple wait strategies.
    
    Returns:
        (success, html_content, error_message, final_url)
    """
    wait_strategies = ["domcontentloaded", "networkidle", "timeout"]
    delays = [1, 2, 4]  # Exponential backoff in seconds
    
    for attempt in range(max_retries):
        for strategy in wait_strategies:
            try:
                if strategy == "timeout":
                    # Final fallback: wait fixed 45s
                    html, final_url = await fetch_with_timeout(url, timeout=45000)
                else:
                    html, final_url = await fetch_with_wait(url, wait_until=strategy)
                
                if html and len(html) > 1000:  # Minimum viable HTML
                    return (True, html, None, final_url)
                    
            except TimeoutError as e:
                logger.warning(f"Attempt {attempt+1}/{max_retries}, strategy {strategy}: Timeout")
                if strategy == wait_strategies[-1] and attempt < max_retries - 1:
                    await asyncio.sleep(delays[attempt])
                continue
                
            except Exception as e:
                logger.error(f"Attempt {attempt+1}/{max_retries}, strategy {strategy}: {str(e)}")
                if strategy == wait_strategies[-1] and attempt < max_retries - 1:
                    await asyncio.sleep(delays[attempt])
                continue
    
    return (False, None, f"Failed after {max_retries} retries with all wait strategies", url)
```

#### Concurrent AI Healing with Bounded Concurrency

```python
async def heal_selectors_concurrent(
    platform: str,
    selectors: Dict[str, str],
    html_content: str,
    max_concurrent: int = 5
) -> List[HealingResult]:
    """
    Heal multiple selector fields concurrently with bounded concurrency.
    """
    semaphore = asyncio.Semaphore(max_concurrent)
    
    async def heal_with_semaphore(field_name: str, selector: str) -> HealingResult:
        async with semaphore:
            try:
                # Call AI healing
                suggestion, confidence, raw = await heal_selector_with_ai(
                    platform, field_name, selector, html_content
                )
                
                # Validate suggestion against HTML
                validation = None
                if suggestion:
                    validation = validate_selector_against_html(suggestion, html_content)
                    
                    # Flexible acceptance: accept if confidence >= 0.4 AND selector is valid
                    if confidence < 0.4 or (validation and not validation.is_valid):
                        suggestion = None
                
                return HealingResult(
                    field_name=field_name,
                    suggestion=suggestion,
                    confidence=confidence,
                    raw_response=raw,
                    validation=validation,
                    error=None
                )
                
            except Exception as e:
                logger.error(f"AI healing failed for {field_name}: {str(e)}")
                return HealingResult(
                    field_name=field_name,
                    suggestion=None,
                    confidence=None,
                    raw_response=None,
                    validation=None,
                    error=str(e)
                )
    
    # Process all fields concurrently
    tasks = [
        heal_with_semaphore(field_name, selector)
        for field_name, selector in selectors.items()
    ]
    
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    # Handle exceptions in results
    healing_results = []
    for result in results:
        if isinstance(result, Exception):
            logger.error(f"Unexpected error in concurrent healing: {str(result)}")
            continue
        healing_results.append(result)
    
    return healing_results
```

#### Selector Validation Against HTML

```python
def validate_selector_against_html(selector: str, html_content: str) -> ValidationResult:
    """
    Validate CSS selector against HTML using BeautifulSoup.
    
    Returns:
        ValidationResult with is_valid, match_count, error, parsed_selector
    """
    try:
        from bs4 import BeautifulSoup
        
        # Parse HTML
        soup = BeautifulSoup(html_content, 'html.parser')
        
        # Try to select elements
        elements = soup.select(selector)
        match_count = len(elements)
        
        return ValidationResult(
            is_valid=True,
            match_count=match_count,
            error=None,
            parsed_selector=selector
        )
        
    except Exception as e:
        return ValidationResult(
            is_valid=False,
            match_count=0,
            error=f"Selector parsing failed: {str(e)}",
            parsed_selector=None
        )
```

#### Status and Reason Code Assignment

```python
def determine_selector_status(
    db_value: Optional[str],
    healing_result: Optional[HealingResult]
) -> Tuple[SelectorStatus, str]:
    """
    Determine status and reason for a selector field.
    
    Returns:
        (status, reason_message)
    """
    # No AI suggestion
    if not healing_result or not healing_result.suggestion:
        if healing_result and healing_result.error:
            return (SelectorStatus.AI_ERROR, f"AI healing failed: {healing_result.error}")
        return (SelectorStatus.NO_SUGGESTION, "AI did not return a suggestion")
    
    # AI suggestion exists
    live_value = healing_result.suggestion
    validation = healing_result.validation
    confidence = healing_result.confidence or 0.0
    
    # Invalid selector
    if validation and not validation.is_valid:
        return (
            SelectorStatus.INVALID_SELECTOR,
            f"Selector failed parsing: {validation.error}"
        )
    
    # Zero matches
    if validation and validation.match_count == 0:
        return (
            SelectorStatus.ZERO_MATCHES,
            "Selector is valid but matches zero elements in HTML"
        )
    
    # Low confidence (but valid and matches elements)
    if confidence < 0.5:
        return (
            SelectorStatus.LOW_CONFIDENCE,
            f"AI confidence {confidence:.2f} below threshold but selector is valid"
        )
    
    # Compare with DB value
    if db_value and live_value == db_value:
        return (
            SelectorStatus.UNCHANGED,
            f"Selector matches DB and validates successfully (confidence: {confidence:.2f})"
        )
    
    # Changed
    return (
        SelectorStatus.CHANGED,
        f"AI suggested updated selector with confidence {confidence:.2f}"
    )
```

### UI Component Design

#### Side-by-Side Comparison Layout

```python
def render_selector_comparison(comparison_data: CompareResponse):
    """
    Render side-by-side selector comparison with status chips and bulk actions.
    """
    # Display diagnostics at top
    render_diagnostics(comparison_data)
    
    # Bulk apply actions
    changed_fields = [
        field for field, comp in comparison_data.comparisons.items()
        if comp.status == SelectorStatus.CHANGED
    ]
    
    if changed_fields:
        st.subheader("Bulk Actions")
        col1, col2 = st.columns(2)
        
        with col1:
            if st.button("Apply All Changed Fields", type="primary"):
                apply_bulk_selectors(changed_fields, comparison_data)
        
        with col2:
            selected_fields = st.multiselect(
                "Select fields to apply",
                options=changed_fields,
                default=[]
            )
            if selected_fields and st.button("Apply Selected"):
                apply_bulk_selectors(selected_fields, comparison_data)
    
    # Render each field comparison
    st.subheader("Field Comparisons")
    
    for field_name, comparison in comparison_data.comparisons.items():
        render_field_comparison(field_name, comparison)

def render_field_comparison(field_name: str, comparison: SelectorComparison):
    """
    Render a single field comparison with side-by-side layout.
    """
    # Field header with status chip
    col_header, col_status = st.columns([3, 1])
    with col_header:
        st.markdown(f"### {field_name}")
    with col_status:
        render_status_chip(comparison.status)
    
    # Side-by-side selector display
    col_db, col_live = st.columns(2)
    
    with col_db:
        st.markdown("**Database Selector**")
        if comparison.db_value:
            st.code(comparison.db_value, language="css")
        else:
            st.info("No DB selector")
    
    with col_live:
        st.markdown("**Live Selector (AI Healed)**")
        if comparison.live_value:
            st.code(comparison.live_value, language="css")
            
            # Show validation info
            if comparison.match_count is not None:
                st.caption(f"Matches: {comparison.match_count} elements")
            if comparison.confidence is not None:
                st.caption(f"Confidence: {comparison.confidence:.2f}")
        else:
            st.warning(comparison.reason or "No live selector")
    
    # Per-field apply button (only for changed fields)
    if comparison.status == SelectorStatus.CHANGED:
        if st.button(f"Apply {field_name}", key=f"apply_{field_name}"):
            apply_single_selector(field_name, comparison.live_value)
    
    st.divider()

def render_status_chip(status: SelectorStatus):
    """
    Render colored status chip based on selector status.
    """
    colors = {
        SelectorStatus.CHANGED: "🟢 Changed",
        SelectorStatus.UNCHANGED: "⚪ Unchanged",
        SelectorStatus.NO_SUGGESTION: "🟡 No Suggestion",
        SelectorStatus.AI_ERROR: "🔴 AI Error",
        SelectorStatus.LOW_CONFIDENCE: "🟡 Low Confidence",
        SelectorStatus.INVALID_SELECTOR: "🟠 Invalid",
        SelectorStatus.ZERO_MATCHES: "🔴 Zero Matches"
    }
    
    st.markdown(f"`{colors.get(status, status.value)}`")

def render_diagnostics(comparison_data: CompareResponse):
    """
    Render fetch and AI diagnostics at top of comparison.
    """
    st.subheader("Diagnostics")
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        if comparison_data.fetch_success:
            st.success(f"✓ HTML Fetch Success ({comparison_data.html_length:,} bytes)")
        else:
            st.error(f"✗ HTML Fetch Failed: {comparison_data.fetch_error}")
    
    with col2:
        if comparison_data.ai_attempted:
            if comparison_data.ai_error:
                st.error(f"✗ AI Healing Failed: {comparison_data.ai_error}")
            else:
                st.success("✓ AI Healing Completed")
        else:
            st.info("AI Healing Not Attempted")
    
    with col3:
        st.info(f"Final URL: {comparison_data.final_url}")
    
    st.divider()
```

### Error Handling Strategy

#### Fetch Errors

1. **Timeout Errors**: Retry with exponential backoff, try different wait strategies
2. **Network Errors**: Retry with exponential backoff, return fetch_error diagnostic
3. **Invalid URL**: Return fetch_error immediately without retry
4. **Blocked by Platform**: Return fetch_error with specific message about blocking

#### AI Healing Errors

1. **API Rate Limit**: Use circuit breaker to prevent repeated calls, return ai_error diagnostic
2. **Invalid Response**: Preserve raw response text, return ai_error with parse failure message
3. **Low Confidence**: Accept if selector is valid and matches elements, otherwise mark as low_confidence status
4. **Concurrent Failures**: Continue processing other fields, return per-field error messages

#### Validation Errors

1. **Invalid Selector Syntax**: Mark as invalid_selector status with BeautifulSoup error message
2. **Zero Matches**: Mark as zero_matches status with match count
3. **HTML Parse Error**: Return validation error, do not accept selector

#### Apply Errors

1. **Database Update Failure**: Return error in ApplyResponse, do not refresh comparison
2. **Partial Update Success**: Return list of successfully updated fields, show warning for failures
3. **Refresh Failure**: Return apply success but null refreshed_comparison, show warning in UI

### Integration Points

#### Backend → AI Service

- `compare_selectors` calls `heal_selectors_concurrent` with platform, selectors, html_content
- AI service returns `List[HealingResult]` with suggestions, confidence, validation
- Backend transforms healing results into `SelectorComparison` objects with status and reason

#### Backend → Database

- `apply_selectors` updates platform.selectors JSONB field using `flag_modified`
- Uses existing `_normalize_selector_value` for format compatibility
- Commits transaction and returns updated field list

#### Backend → Frontend (API Client)

- API client parses `CompareResponse` with new diagnostic fields
- Handles backward compatibility by providing default values for missing fields
- Transforms response into Streamlit-friendly data structures

#### Frontend → UI Components

- Streamlit page calls API client methods
- Transforms API responses into UI component props
- Manages session state for comparison data and apply results
- Triggers auto-refresh after successful apply

### Backward Compatibility

#### Existing Endpoint Behavior

1. **use_ai=false**: Skip AI healing entirely, return only DB selectors (unchanged)
2. **include_html=false**: Omit html_content from response, still return diagnostics (unchanged)
3. **Cached Responses**: Redis cache lookup before AI healing (unchanged)
4. **Circuit Breaker**: Block repeated AI calls for same platform-field (unchanged)

#### Response Schema Evolution

1. **New Fields**: Add diagnostic fields with default values for backward compatibility
2. **Optional Fields**: Make all new fields optional in response schema
3. **Client Handling**: API client provides default values if fields are missing

#### Database Schema

1. **No Schema Changes**: Use existing platform.selectors JSONB field
2. **Format Compatibility**: Continue using `_normalize_selector_value` for all formats
3. **Migration**: No migration required, fix works with existing data
