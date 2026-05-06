# Bugfix Requirements Document

## Introduction

The selector compare flow in the admin dashboard frequently returns empty live selectors and HTML output, making it impossible to verify or update platform scraper configurations. This bug affects the ability to maintain and heal scraper selectors across all e-commerce platforms (Amazon, Flipkart, Myntra, Nykaa, Croma, Meesho).

The root causes include:
- Unreliable HTML fetching without retries or proper wait strategies
- All-or-nothing AI healing that discards partial results
- Missing selector validation against fetched HTML
- Insufficient diagnostic information in the UI
- No clear side-by-side comparison workflow

This fix implements robust fetching, reliable AI healing with validation, comprehensive diagnostics, and a clear side-by-side UI with safe one-click apply functionality.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN the compare endpoint fetches HTML from a platform test URL THEN the system uses a single fetch attempt with only domcontentloaded wait, causing frequent failures when pages load slowly or require additional network requests

1.2 WHEN HTML fetch fails or times out THEN the system returns empty html_content and zero html_length without diagnostic information about why the fetch failed

1.3 WHEN AI healing processes selector fields THEN the system uses strict sequential processing and discards suggestions with confidence below 0.5 or parse failures, resulting in empty live_selectors for entire platforms

1.4 WHEN AI returns a selector suggestion THEN the system does not validate whether the selector actually matches any elements in the fetched HTML before returning it

1.5 WHEN a live selector is empty or missing THEN the system returns generic "no_suggestion" status without explaining whether it was due to AI error, low confidence, invalid selector, or zero matches

1.6 WHEN the Streamlit UI displays comparison results THEN the system shows empty sections without clear diagnostic messages, making it impossible to understand why selectors are missing

1.7 WHEN a user wants to apply changed selectors THEN the system only provides per-field apply buttons without bulk actions for multiple changed fields

1.8 WHEN selectors are applied to the database THEN the system does not automatically refresh the comparison view to show the updated state

### Expected Behavior (Correct)

2.1 WHEN the compare endpoint fetches HTML from a platform test URL THEN the system SHALL implement retry logic with exponential backoff and multiple wait strategies (domcontentloaded, networkidle, timeout fallback) to ensure reliable HTML retrieval

2.2 WHEN HTML fetch fails or times out THEN the system SHALL return diagnostic payload including fetch_success boolean, fetch_error string, final_url, html_length, ai_attempted boolean, and ai_error string

2.3 WHEN AI healing processes selector fields THEN the system SHALL use concurrent processing with bounded concurrency, accept lower confidence thresholds if selectors are valid and match DOM elements, and preserve raw AI suggestions even when parse fails

2.4 WHEN AI returns a selector suggestion THEN the system SHALL validate the selector against fetched HTML using BeautifulSoup to ensure it parses correctly and matches at least one element

2.5 WHEN a live selector is empty or missing THEN the system SHALL return explicit per-field reason codes (no_ai_suggestion, ai_error, low_confidence, invalid_selector, zero_matches) with descriptive messages

2.6 WHEN the Streamlit UI displays comparison results THEN the system SHALL always render DB selector on left and Live selector on right for every field, with status chips (changed, unchanged, no_suggestion, invalid, zero_matches) and explicit reason text when selectors are empty

2.7 WHEN a user wants to apply changed selectors THEN the system SHALL provide top-level bulk actions ("Apply Selected Changed Fields", "Apply All Changed Fields") in addition to per-field apply buttons

2.8 WHEN selectors are applied to the database THEN the system SHALL automatically refresh the comparison view and display a success summary showing the number of fields updated and list of updated field names

### Unchanged Behavior (Regression Prevention)

3.1 WHEN the compare endpoint is called with use_ai=false THEN the system SHALL CONTINUE TO return only DB selectors without attempting AI healing

3.2 WHEN the compare endpoint is called with include_html=false THEN the system SHALL CONTINUE TO omit html_content from the response while still returning html_length and diagnostics

3.3 WHEN DB selectors are stored in various formats (string, dict with selector, dict with css, dict with value) THEN the system SHALL CONTINUE TO normalize them correctly using _normalize_selector_value

3.4 WHEN the apply endpoint receives selector updates THEN the system SHALL CONTINUE TO use flag_modified to mark JSONB fields as changed and commit updates to the database

3.5 WHEN AI healing is cached THEN the system SHALL CONTINUE TO use Redis cache with TTL to avoid redundant API calls for the same selector healing requests

3.6 WHEN circuit breaker blocks a platform-field combination THEN the system SHALL CONTINUE TO prevent repeated AI calls until the recovery timeout expires

3.7 WHEN the Streamlit UI displays HTML preview and field inspector THEN the system SHALL CONTINUE TO show full HTML structure in expandable section and match counts for both DB and Live selectors

3.8 WHEN API client methods are called THEN the system SHALL CONTINUE TO maintain backward compatibility with existing method signatures and return formats
