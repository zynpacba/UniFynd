# UniFynd – Login & Register Pages

## 1. Related Files

- `login.html` – Login page and form.
- `register.html` – Registration page and form.
- `js/login.js` – Login form handling and demo authentication.
- `style/auth.css` – Shared authentication page styles.

## 2. Form Fields

| Field | Data Type | Login | Register |
|---|---|---|---|
| `full_name` | String | No | Required |
| `email` | Email | Required | Required |
| `password` | String | Required | Required |
| `confirm_password` | String | No | Required |

## 3. Current Frontend Functionality

**Login:**
- Required field and email format validation.
- Loading state on form submission.
- Reads an optional `redirect` query parameter.
- Allows redirection to the Report Item page; otherwise redirects to the Landing Page.
- Currently uses demo authentication through `localStorage`.
- Does not verify email or password.

**Register:**
- Required field and email format validation.
- Minimum password length of 8 characters.
- Checks whether the password and confirmation match.
- Displays a loading state when the form is submitted.

## 4. Backend Integration Requirements

**Registration:**
- Receive the user's full name, email and password.
- Validate all fields on the server side.
- Check whether the email is already registered.
- Verify that the password and confirmation match.
- Hash the password securely before storing it.
- Create the user account.
- Return appropriate success or error responses.

**Login:**
- Receive the email and password.
- Verify the credentials against the stored account.
- Create and manage an authenticated session securely.
- Return appropriate responses for successful and failed login attempts.
- Support the `redirect` flow after successful authentication.
- Do not rely on the frontend `localStorage` flag for authentication.

**General:**
- Implement logout functionality.
- Provide the current user's authentication status for other pages.
- Protect pages and actions that require authentication.
- Enforce server-side validation and appropriate CSRF protection.

## 5. Backend Data Requirements

**Registration input:**
- `full_name`
- `email`
- `password`
- `confirm_password` (validation only; must not be stored)

**Login input:**
- `email`
- `password`

**Authenticated user information:**
- User ID
- Full name
- Email
- Authentication status

## 6. Current Status

- Frontend forms and validation: Implemented.
- Responsive design: Implemented.
- Login authentication: Demo only.
- Registration and account creation: Pending backend integration.
- Authentication endpoints and response formats: Not defined.
- Session management and logout: Pending.

# UniFynd – Landing Page

## 1. Related Files
- `landing_page.html` – Landing page structure and content.
- `js/landing.js` – Recent items rendering, report button redirection, mobile navigation and footer year.
- `style/landing.css` – Landing page styles and responsive layout.
- `style/navbar.css` – Shared navigation styles.
- `style/base.css` – Shared base styles.
- `js/navbar.js` – Navigation-related functionality.

## 2. Page Features

**Navigation:**
- Provides links to Home, Browse Items, About Us and FAQ.
- Displays Log In and Sign Up actions for guests.
- Displays My Profile, Notifications and Log Out actions for authenticated users.
- Includes a mobile navigation menu.
- Contains a notification popover with a Recent Activity section.

**Hero Section:**
- Introduces UniFynd and its campus-focused lost-and-found purpose.
- Provides two main actions:
  - **I Lost Something:** Redirects to Browse Items.
  - **I Found Something:** Redirects to Report Item if the user is logged in; otherwise, redirects to Login with a return URL.
- Includes a static illustration explaining the matching concept.
- Provides a link to the Recent Items section.

**Recently Reported Items:**
- Displays the three most recent item listings.
- Each card includes:
  - Item image or image placeholder
  - Lost/Found status
  - Category
  - Item title
  - Short description
  - University name
  - Campus and location
  - Item date
  - View Details link
- Clicking View Details redirects to the Item Detail page using the item ID.
- Includes a link to Browse Items.

**Footer:**
- Displays the current year dynamically.
- Includes the UniFynd slogan.

## 3. Backend Integration Requirements

**Recent Items:**
- Retrieve the three most recently reported listings from the database.
- Return the data in a structure compatible with the Browse Items listing format.
- Include the fields required by the landing page:
  - `id`
  - `title`
  - `description`
  - `type`
  - `category`
  - `universityLabel`
  - `campusLabel`
  - `locationLabel`
  - `date`
  - `image`
- Replace the hardcoded `recentItems` array with the backend response.
- Ensure the listings are ordered by their reporting date, with the newest first.
- Return valid item IDs so that View Details opens the correct listing.
- Provide the correct image URL or allow the frontend to display the image placeholder.

**Authentication and Navigation:**
- Provide the current user's authentication status.
- Update the navigation according to the user's session.
- Allow guests to browse items without logging in.
- Require authentication before accessing Report Item.
- Preserve the requested destination through the `redirect` parameter after login.
- Support logout and update the navigation after the session ends.

**Notifications:**
- Retrieve the authenticated user's recent notifications.
- Display the notification content in the Recent Activity popover.
- Show the notification indicator when unread notifications exist.
- Display an appropriate empty state when there are no notifications.

## 4. Important Business Rules & Warnings

- The Landing Page and Browse Items should use a consistent item data structure. Field names and formats should not differ between the two pages.
- Only valid and publicly visible listings should appear in Recent Items. Returned or deleted listings should not be displayed as active listings.
- The Recent Items section should always display up to three listings. If fewer than three listings are available, display the available ones.
- Guests must be able to access Browse Items and Item Details without authentication.
- Only authenticated users can access Report Item.
- After a guest logs in through the Report Item flow, the user should be redirected back to Report Item.
- The current login check uses a `localStorage` flag (`unifynd_is_authenticated`). This is only demo functionality and must not be used as the actual authentication mechanism.
- User permissions and authentication must be verified by the backend, not only by frontend JavaScript.
- Item descriptions and other database values must be handled safely before being rendered in HTML.
- The hero illustration is static. Its sample search text and possible match are not connected to the actual search or AI matching functionality.
- The notification popover currently contains only a placeholder empty state. Real notification data and unread status must come from the backend.

## 5. Current Status

- Landing page layout and responsive design: Implemented.
- Navigation links and page actions: Implemented.
- Recent Items rendering: Implemented with sample data.
- Backend integration for Recent Items: Pending.
- Real authentication integration: Pending.
- Notification integration: Pending.
- Dynamic notification indicator: Pending.
- Loading, error and empty states for Recent Items: Not implemented.

## Item Detail Page

### 1. Page Features

The Item Detail page allows users to:

- View the full details of a lost or found item.
- View item images, category, campus, location and description.
- View the listing status (Active or Returned).
- View potential matching listings.
- Contact the listing creator.
- Edit their own listings.
- Mark their own listings as returned.
- Access matching results only when signed in.

**User permissions:**

| Action | Guest | Signed-in Visitor | Listing Creator |
|---|---|---|---|
| View item details | Yes | Yes | Yes |
| View AI matches | No | Yes | Yes |
| Send a message | No | Yes | No |
| Edit listing | No | No | Yes |
| Mark as returned | No | No | Yes |

Returned listings remain viewable, but contact, management and matching actions are disabled.

### 2. Data Required from Backend

The page needs the following information:

**Item details:**
- Item ID
- Item name
- Item type (Lost / Found)
- Description
- Category
- Campus
- Location
- Specific location (optional)
- Item date
- Posted date
- Image URL(s)
- Listing status
- Listing creator ID

**User information:**
- Current user ID
- Authentication status
- Listing ownership information

**Matching information:**
- Matching status
- Potential matching item details
- Similarity scores
- Matching result count

### 3. Requests Sent to Backend

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/items/{id}` | Retrieve item details |
| GET | `/api/auth/me` | Retrieve current user information |
| PATCH | `/api/items/{id}` | Update item details |
| PATCH | `/api/items/{id}/status` | Mark an item as returned |
| GET | `/api/items/{id}/matches` | Retrieve potential matches |
| POST | `/api/items/{id}/matches` | Start or retry matching |
| POST | `/api/conversations` | Create or retrieve a conversation |

These are proposed endpoints and may be adjusted during backend development.

### 4. Data Returned to Frontend

**Item response:**

The backend should return the item information listed in Section 2, including its current status and creator ID.

**User response:**

The backend should provide the authenticated user's ID and authentication information so the frontend can display the correct actions.

**Matching response:**

Each matching result should include:

- Item ID
- Item name
- Item type
- Description
- Category
- Campus
- Location
- Item date
- Image URL (if available)
- Similarity score

The response should also indicate the matching state (Loading, Completed, Empty, Error or Closed).

### 5. Backend Requirements

- Only the listing creator can edit or mark their listing as returned.
- Guests must not receive matching results.
- Only active listings should be included in matching results.
- Lost listings should match Found listings and vice versa.
- The current listing must be excluded from its own matching results.
- Returned listings must not be included in future matches.
- Private contact and ownership verification information must never be exposed in public responses or matching results.
- All permissions must be validated on the backend.
- Item status changes must be saved permanently.
- Invalid or missing item IDs must return appropriate errors.

# UniFynd – Report Item Page

## 1. Related Files
- `report_item.html` – Report form structure and input fields.
- `js/report_item.js` – Form validation, photo handling and API request.
- `js/report_item.ts` – TypeScript source for the report form logic.
- `style/report_item.css` – Report page styles.
- `style/navbar.css` – Navigation styles.
- `style/base.css` – Shared base styles.

## 2. Page Features

**Report Type:**
- Users can select either Lost or Found.
- The date label and submit button text change according to the selected type.
- Verification details are displayed only when Found is selected.

**Report Form:**
- Collects the following information:
  - Item name
  - Category
  - Description
  - University
  - Campus
  - General location
  - Specific location (optional)
  - Date lost or found
  - Photo (optional)
  - Verification details (Found items only)
- Includes a character counter for the description.
- Campus options depend on the selected university.
- Prevents users from selecting a future date.

**Photo Upload:**
- Supports JPG, PNG and WEBP formats.
- Maximum file size is 5 MB.
- Allows users to select or drag and drop one photo.
- Displays a photo preview, file name and file size.
- Allows users to remove the selected photo.
- Displays validation and preview errors.

**Form Submission:**
- Validates required fields before submission.
- Displays loading, success and error messages.
- Disables the submit button while the request is being processed.
- Prevents duplicate submissions.
- Resets the form after a successful response.

## 3. Form Data

The frontend sends the report as `multipart/form-data`.

| Field | Required | Description |
|---|---|---|
| `type` | Yes | `lost` or `found` |
| `title` | Yes | Item name |
| `category` | Yes | Item category |
| `description` | Yes | Item description |
| `university` | Yes | University identifier |
| `campus` | Yes | Campus identifier |
| `location` | Yes | General location |
| `specific_location` | No | More detailed location |
| `event_date` | Yes | Date lost or found |
| `photo` | No | Uploaded image file |
| `verification_details` | Found only | Private information used to verify ownership |

**Allowed values:**
- Categories: `electronics`, `documents`, `accessories`, `clothing`, `other`
- University: `istanbul-medipol-university`
- Campuses: `kavacik-kuzey`, `kavacik-guney`, `halic`
- Locations: `library`, `classroom`, `lecture-hall`, `cafeteria`, `dining-area`, `laboratory`, `copy-center`, `conference-hall`, `store`, `other`

## 4. Backend Integration Requirements

**Create a Report:**
- Provide an authenticated endpoint: `POST /api/reports/`.
- Accept `multipart/form-data`.
- Receive and validate all submitted fields.
- Associate the report with the currently authenticated user.
- Generate a unique item ID.
- Save the report with its creation timestamp.
- Store the uploaded photo and return its accessible URL.
- Set the initial report status to active.
- Return the created report information, including its ID.

**Authentication:**
- Require users to be logged in before creating a report.
- Identify the report owner through the authenticated session, not through a user ID submitted by the frontend.
- Return an appropriate unauthorized response when the user is not authenticated.

**Photo Handling:**
- Validate file type, actual file content and file size on the server.
- Allow only one photo per report.
- Store the image securely.
- Return a clear validation error if the upload fails.

**Validation and Responses:**
- Validate required fields and allowed values on the server.
- Check that the selected campus belongs to the selected university.
- Validate that `event_date` is not in the future.
- Return field-specific validation errors where possible.
- Return a clear success response containing the created item ID.
- Return appropriate error responses for authentication, validation and upload failures.

**Matching Workflow:**
- After a report is successfully created, make it available to the matching process.
- Matching should compare Lost reports with Found reports.
- The report should not be matched with itself.
- Only eligible active reports should be considered.

## 5. Important Business Rules & Warnings

- `verification_details` must remain private. It must never appear in public item details, Browse Items cards or search results.
- Verification details should only be accessible to authorized users and used during the ownership verification process.
- The frontend hides and disables verification details for Lost reports, but the backend must also reject or ignore this field when `type` is `lost`.
- The report owner must come from the authenticated session. Do not trust a user ID sent by the client.
- The university, campus, category and location values must be validated against supported values on the server.
- The current frontend supports only Istanbul Medipol University and its three campuses. The backend should use consistent identifiers and allow future universities and campuses to be added.
- A photo is optional. Reports without photos must still be accepted.
- The frontend's 5 MB and file-type checks are not sufficient security measures. Server-side validation is required.
- The frontend currently sends the request to `/api/reports/`. The backend endpoint and response format must match this implementation or the frontend must be updated.
- The frontend currently resets the form after a successful response but does not redirect to the created Item Detail page. The desired post-submission flow should be agreed upon.
- Prevent duplicate report creation if a user submits the same request more than once due to network issues or repeated actions.

## 6. Current Status

- Report form and responsive layout: Implemented.
- Lost/Found selection and conditional fields: Implemented.
- Form validation: Implemented on the frontend.
- Photo preview and upload preparation: Implemented.
- API request: Implemented, targeting `/api/reports/`.
- Backend report creation: Pending integration.
- Server-side validation and photo storage: Pending.
- Authentication enforcement: Pending backend integration.
- Matching workflow after report creation: Pending.
- Post-submission redirect: Not implemented.

## Browse Items Page

### Related Files
- `pages/browse_items.html`
- `js/browse.js`
- `style/browse.css`
- `style/navbar.css`
- `style/base.css`
- `js/navbar.js`

### Page Features
- Displays lost and found item listings as cards.
- Provides keyword search by item title and description.
- Supports filtering by:
  - Listing type: Lost / Found
  - University
  - Category
  - Campus
  - Building / Location
  - Date: Last 7, 30, or 90 days
- Supports sorting by newest, oldest, and item name (A–Z).
- Displays six items per page with pagination.
- Shows the result count and an empty state when no items match the search or filters.
- Includes a Clear Filters button that resets all filters and sorting options.
- Reads an optional `q` search parameter from the URL. This allows another page, such as the landing page, to open Browse Items with a pre-filled search query.
- Each item card displays its type, category, title, description, university, campus, location, date, and image (or an image placeholder).
- The View Details link opens the corresponding Item Detail page using the item's ID.
- Includes a Report an Item button and responsive navigation.

### Backend Developer Requirements

**1. Retrieve Listings**

The backend should provide the item records displayed on this page. The current JavaScript uses sample data, so this array must be replaced with data retrieved from the backend.

Each listing should provide the following information:

| Field | Purpose |
|---|---|
| `id` | Unique item ID |
| `title` | Item name |
| `description` | Item description |
| `type` | `lost` or `found` |
| `category` | Item category |
| `university` | University identifier |
| `universityLabel` | University display name |
| `campus` | Campus identifier |
| `campusLabel` | Campus display name |
| `location` | Building/location identifier |
| `locationLabel` | Location display name |
| `date` | Lost/found date |
| `image` | Image URL or null |

The backend should return consistent field names and values so the same listing data can also be used by the Landing Page and Item Detail page.

**2. Search and Filtering**

The backend should support the search and filter options available on the page:

- Keyword search across item titles and descriptions.
- Filtering by listing type, university, category, campus, and location.
- Date filtering for the last 7, 30, and 90 days.
- Sorting by newest, oldest, and name (A–Z).

Filtering and sorting should work together. Applying a new search or filter should reset the current page to the first page.

**3. Pagination**

- The current frontend displays 6 items per page.
- The backend should support pagination for larger listing datasets.
- It should provide enough information to determine the total number of matching results and available pages.
- Search, filters, and sorting should be applied consistently across pages.

**4. Listing Visibility**

- Only listings that are allowed to appear publicly should be returned.
- Returned, deleted, or otherwise inactive listings should not appear in the public results.
- The backend should apply visibility rules before calculating the result count and pagination.

### Important Notes & Warnings

- **Sample data:** The current `items` array contains six hardcoded examples. It is not connected to the database.
- **Dynamic filter options:** University, category, and campus dropdown options are currently generated from the available item data. The backend must provide consistent values and display labels. If a category or campus has no listings, consider whether it should still appear as a filter option.
- **Date handling:** The date filter uses the listing date and includes records within the selected number of days. Backend and frontend should use consistent date and timezone rules.
- **Search behavior:** Search currently runs when the Search button is submitted, not on every keystroke. It checks only the title and description.
- **URL search parameter:** The page reads `q` from the URL. This behavior should be preserved when connecting the landing page or other search entry points.
- **Image handling:** Listings without an image display a placeholder. The backend should return a valid image URL or `null`.
- **Safe rendering:** User-provided listing content must be handled safely. The current JavaScript escapes HTML values before rendering cards; this protection should not be removed.
- **Item Detail integration:** The View Details link passes the listing ID as `item_detail.html?id=...`. The Item Detail page must use this ID to retrieve the correct record.
- **No API connection yet:** Search, filtering, sorting, and pagination currently operate on the local sample array. They must be connected to backend data.

### Current Implementation Status
- Page layout and responsive design: Implemented.
- Search and filter interface: Implemented with sample data.
- Sorting and pagination: Implemented with sample data.
- Empty state: Implemented.
- Dynamic item cards: Implemented with sample data.
- Backend listing retrieval: Pending.
- Backend search, filtering, sorting, and pagination: Pending.
- Integration with Item Detail: Frontend link implemented; backend data integration pending.

## Profile Page

### Related Files
- `profile.html`
- `js/profile.js` / `js/profile.ts`
- `style/profile.css`

### Page Features
- Displays user information, university and campus.
- Shows dashboard statistics: Total Listings, Active Listings, Returned Items and AI Matches.
- Displays the user's own listings.
- Filters listings by type (All / Lost / Found) and status (All / Active / Returned).
- Allows users to update listing status and delete listings.
- Displays potential AI matches with a Review Match action.
- Shows recent activity and notifications.
- Includes empty, loading, success and error states.

### Backend Requirements
- Retrieve the authenticated user's profile information and listings.
- Provide accurate dashboard statistics.
- Support listing status updates through `PATCH /api/reports/{id}/`.
- Support listing deletion through `DELETE /api/reports/{id}/`.
- Retrieve AI matches related to the user's listings, including similarity scores and listing IDs.
- Retrieve recent activity and notifications, including read/unread status.

### Important Notes
- Only authenticated users should access their own profile.
- Users must only update or delete listings they own.
- The current frontend supports `active` and `returned` status filters, while the project data model also includes `in_contact`. These should be aligned.
- Marking an item as returned should update its eligibility for AI matching.
- AI similarity scores are suggestions, not proof of ownership.
- Private contact and verification details must never appear in public match results.
- Status update and delete requests are implemented in the frontend, but profile data, listings, matches and activity still need backend integration.

### Current Implementation Status
- Profile layout and listing filters: Implemented.
- Status update and delete requests: Implemented in frontend.
- Profile and listing data retrieval: Pending.
- Dashboard statistics integration: Pending.
- AI matches, recent activity and notifications integration: Pending.


## Profile Settings Page

### Related Files
- `profile_settings.html`
- `js/profile_settings.ts`
- `style/profile_settings.css`

### Page Features
- Allows users to update their first name, last name, email, university and campus.
- Allows users to change their password.
- Includes password visibility toggles.
- Provides inline validation and success/error messages.
- Includes loading states while forms are submitted.
- Provides navigation between Account and Password sections.

### Backend Requirements
- Retrieve the authenticated user's current account information.
- Support account updates through `PATCH /api/profile/`.
- Support password changes through `POST /api/profile/change-password/`.
- Return field-specific validation errors and success/error messages.
- Provide valid university and campus options.

### Important Notes
- Only authenticated users should access this page.
- Users must only update their own account information.
- Email addresses and personal contact details must not be publicly displayed.
- Password changes must verify the current password.
- The backend must enforce password rules; frontend validation alone is not sufficient.
- Both requests use session-cookie authentication and CSRF protection.

### Current Implementation Status
- Page layout and responsive design: Implemented.
- Account and password form validation: Implemented.
- API requests for account and password updates: Implemented in frontend.
- Backend integration and user data retrieval: Pending.
- University and campus options are currently hardcoded.

# 404 — Page Not Found

The 404 page provides a user-friendly error screen when users attempt to access a non-existent page. Its design reflects UniFynd's campus-focused lost-and-found concept.

### Features

- Custom 404 error message and campus-themed illustration.
- Navigation options based on the user's authentication status.
- Responsive design for desktop, tablet, and mobile devices.
- CSS-only mobile navigation.
- Notification popover for authenticated users.
- Consistent colors, typography, and branding.

### Related Files

- `404.html` — Page structure.
- `css/404.css` — Page-specific styling.
- `css/base.css` — Shared styles and design variables.
- `css/navbar.css` — Shared navigation styles.
- `assets/404.png` — Custom error page illustration.

### Technical Notes

No JavaScript is required for this page.

Authentication-based navigation, real notification data, and HTTP 404 error handling will be implemented during backend integration.


# Help & FAQ Page

**Files:** `help_faq.html`, `help_faq.css`

The Help & FAQ page provides answers to frequently asked questions and allows users to contact the UniFynd support team. It is accessible to both guests and registered users.

**Features:**
- Interactive FAQ accordion with seven questions.
- Information about item reporting, AI matching, ownership verification, privacy, and listing statuses.
- Help and support section with email contact functionality.
- Custom FAQ and Help illustrations.
- Responsive design for desktop, tablet, and mobile devices.
- Navigation structure prepared for authentication and notifications.

**Technical Details:**
- Developed using HTML5 and CSS3.
- Uses native HTML accordion functionality without JavaScript or TypeScript.
- Reuses `base.css` and `navbar.css`.
- Uses `faq.png` and `help.png` from the assets folder.

**Pending Tasks:**
- Update the official support email address.
- Integrate authentication and notification functionality.
- Verify protected page redirection and browser compatibility.

**Status:** Frontend completed — backend integration and testing pending.


# About Us Page

**Status:** Frontend completed.

**Files:**
- `about_us.html`
- `css/about_us.css`
- `assets/about-us.png`

**Features:**
- Project introduction, mission, and vision.
- Campus-focused approach, AI semantic matching,
  privacy, and ownership verification.
- Four-step How It Works guide.
- Section navigation and back-to-top links.
- Responsive design and custom illustration.
- Guest and authenticated navbar layouts.

**Pending:**
- Authentication and notification integration.
- Final browser and responsive testing.

## Messages & Claims Page

### Related Files
- `messages_claims.html`
- `js/messages_claims.js`
- `style/messages_claims.css`

### Page Features
- Displays conversations and ownership requests in separate tabs.
- Separates incoming and sent requests.
- Allows users to search conversations by item name.
- Displays message history and supports sending messages.
- Shows item details and initial verification notes.
- Allows listing owners to approve or decline incoming requests.
- Allows users to cancel their sent requests.
- Enables messaging after a request is approved.
- Allows listing owners to mark items as returned.
- Includes empty, loading and error states.

### Backend Requirements
- Retrieve the user's conversations and ownership requests.
- Support sending and retrieving messages.
- Support creating, approving, declining and cancelling ownership requests.
- Update request and conversation statuses.
- Retrieve related listing and participant information.
- Support marking an item as returned.
- Provide unread message and request counts.

### Important Notes
- Only conversation participants should access their messages and verification details.
- Only listing owners can approve or decline incoming requests and mark items as returned.
- Messaging should become available only after a request is approved.
- Declined, cancelled or closed requests must not allow new messages.
- Approving a request does not confirm item ownership.
- Verification notes must remain private and visible only to the relevant participants.
- The backend must validate all permissions and request status changes.

### Current Implementation Status
- Page layout and tab navigation: Implemented.
- Conversation and request interface: Implemented.
- Message sending and request actions: Frontend structure implemented.
- Backend data retrieval and API integration: Pending.
- Real-time messaging and unread counts: Pending.
