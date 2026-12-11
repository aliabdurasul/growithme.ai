# User Flows — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Registration & Onboarding

**Entry:** Landing page (register/login)  
**Exit:** Business profile created, ready to connect Instagram

```
[Landing Page] → [Register/Login] → [Email Verification] → [Business Profile Form] → [Dashboard]
```

### Steps
1. User lands on landing page
2. User selects "Get Started" → registration form (email, password)
3. Supabase Auth creates account, sends verification email
4. User verifies email, redirected to business profile form
5. User enters business name, category, description, website, uploads logo
6. Business profile saved, redirected to dashboard

### Edge Cases
- Email already exists → login prompt
- Invalid email format → inline validation error
- Weak password → strength meter + error
- Business profile incomplete → dashboard shows "Complete your profile" banner

---

## 2. Instagram Connection

**Entry:** Dashboard → "Connect Instagram"  
**Exit:** Instagram professional account connected and listed

```
[Dashboard] → [Connect Instagram Button] → [Meta OAuth Redirect] → [Callback] → [Account Discovery] → [Dashboard: Account Connected]
```

### Steps
1. User clicks "Connect Instagram" on dashboard
2. App generates OAuth state parameter (CSRF protection), redirects to Meta OAuth dialog
3. User logs into Meta, grants permissions (instagram_basic, instagram_content_publish, pages_show_list, pages_manage_posts)
4. Meta redirects to callback URL with authorization code + state
5. Backend validates state, exchanges code for access token
6. Backend discovers Instagram professional accounts linked to the user's Facebook Pages
7. User selects an account to connect
8. Encrypted access token stored server-side
9. Dashboard shows connected account with "Connected" badge

### Edge Cases
- User cancels OAuth → redirect back to dashboard with error
- State mismatch → OAuth aborted, security event logged
- No professional accounts found → error: "Connect a professional Instagram account first"
- Token expired → reconnection flow required
- Personal account only → error: "Professional account required"

---

## 3. Product Upload

**Entry:** Dashboard → "Add Product"  
**Exit:** Product photograph uploaded, product record created

```
[Dashboard] → [Add Product] → [Upload Photo] → [Product Details Form] → [Product Saved] → [Dashboard: Product List]
```

### Steps
1. User clicks "Add Product"
2. User selects product photograph (JPG/PNG/WebP, max 10MB)
3. Client validates file type and size before upload
4. File uploaded to Supabase Storage (private bucket)
5. User enters product title, description, price
6. Product record created in database with media_asset reference
7. Product appears in library

### Edge Cases
- File too large → error: "Max 10MB"
- Invalid file type → error: "JPG, PNG, or WebP only"
- Upload fails → retry option, error message
- Network interrupted → resumable upload indicator

---

## 4. Content Creation (Copy + Video)

**Entry:** Dashboard → Product → "Create Content"  
**Exit:** Generated video pending approval

```
[Product Page] → [Create Content] → [AI Copy Generation] → [Video Generation (FFmpeg)] → [Video Generated] → [Awaiting Approval]
```

### Steps
1. User selects product, clicks "Create Content"
2. System requests AI copy (headline, caption, CTA) — mock/demo mode if no AI key
3. Copy displayed for user review (editable)
4. User clicks "Generate Video"
5. Media worker job queued: photo + copy → FFmpeg → MP4 (9:16, 1080x1920)
6. Worker generates preview image
7. Job status: processing → generated
8. Video + preview available for user

### Edge Cases
- No AI key → demo copy (templates/manual input), marked as "demo mode"
- FFmpeg failure → error reported, job status: failed, retry option
- Uploaded photo invalid dimensions → warning, auto-crop or user crop option
- Video generation timeout → job status: failed, user notified

---

## 5. Preview & Approval

**Entry:** Dashboard → Content Project → "Preview"  
**Exit:** Content approved or rejected

```
[Content Project] → [Preview Video] → [Approve / Reject] → [Approved / Rejected]
```

### Steps
1. User views generated video preview (HTML5 video player)
2. User reviews marketing copy overlay
3. User clicks "Approve" or "Reject"
4. If Approve: approval record created (user ID, content ID, asset version, timestamp), status: approved
5. If Reject: reason optional, status: rejected, returns to draft for regeneration

### Rules
- Approval is explicit (checkbox + button, not implicit)
- Approval tied to specific asset version
- If asset is regenerated after approval, approval becomes invalid → re-approval required
- No publishing without approval

---

## 6. Publishing

**Entry:** Content Project → "Publish to Instagram" (only after approval)  
**Exit:** Published on Instagram, result recorded

```
[Approved Content] → [Publish Button] → [Meta API Publish] → [Result Recorded] → [Dashboard: Published]
```

### Steps
1. User clicks "Publish to Instagram"
2. System validates approval record exists and is valid for current asset version
3. System calls Meta API to publish video to connected Instagram account
4. Meta API returns post ID (success) or error
5. Publishing result recorded (post ID, status, timestamp, error if any)
6. Content status: publishing → published (or failed)

### Rules
- Idempotency key used to prevent duplicate posts
- Publishing only to connected professional Instagram account
- Failure → status: failed, error recorded, user can retry
- Success → post visible on Instagram, result history updated

---

## 7. Publishing History

**Entry:** Dashboard → "Publishing History"  
**Exit:** List of publishing results

```
[Dashboard] → [Publishing History] → [List of Results]
```

### Fields per Record
- Content title
- Product name
- Instagram account
- Status (published/failed)
- Post ID (if published)
- Published at timestamp
- Error message (if failed)

---

## 8. State Machine Transitions

```
draft
  → ready_for_generation (copy generated)
  → processing (video generation started)
  → generated (video file exists)
  → awaiting_approval (ready for user review)
  → approved (user approved)
  → rejected (user rejected, back to draft)
  → publishing (publish API called)
  → published (success confirmed)
  → failed (publish or generation error, back to draft or retry)
```

Invalid transitions (e.g., draft → published) are rejected by the application layer.
