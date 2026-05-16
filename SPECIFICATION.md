# FinTrack PWA Specification

## 1. User Personas
### A. The Busy Freelancer (Max)
*   **Background:** Manages multiple clients, has frequent small business expenses (coffee meetings, software subs).
*   **Goal:** Quickly log receipts and categorize them for tax season without manual data entry.
*   **Pain Point:** Forgets to track small expenses, leading to lost tax deductions.

### B. The Budget-Conscious Student (Sarah)
*   **Background:** Lives on a tight monthly allowance.
*   **Goal:** Visualize spending categories (food vs. entertainment) to see where money can be saved.
*   **Pain Point:** Realizes they're out of money mid-month without knowing why.

## 2. User Stories
1.  **As a user,** I want to log in securely using my Google account so that my data is synced across devices.
2.  **As a freelancer,** I want to take a photo of a receipt (or upload one) and have AI auto-extract the amount and category.
3.  **As a student,** I want to see a visual chart of my monthly spending by category so I can identify overspending.
4.  **As a user,** I want to manually add a transaction with a title, amount, and date for cash purchases.
5.  **As a user,** I want to filter my transaction history by date range or category to find specific past spending.
6.  **As a user,** I want to set a monthly budget for specific categories and receive a warning when I'm close to exceeding it.
7.  **As a user,** I want the app to work offline so I can log a transaction even without an internet connection.
8.  **As a user,** I want to delete or edit a transaction if I made a mistake during entry.

## 3. MVP Definition (Version 1.0)
*   **Authentication:** Google Social Login (Firebase Auth).
*   **Core Transactions:** CRUD for **expense, income, and transfers**.
*   **AI-Powered Photo Entry:** Snap a photo of a receipt, utilize Gemini to extract Merchant, Amount, and Category, then present a "Review/Edit" screen before saving.
*   **Payment Methods:** Tracks if a transaction was "Cash", "Debit Card", or "Credit Card".
*   **Multi-Currency support:** Associate a currency with each transaction.
*   **Dashboard:** Total balance, income/expense breakdown (excluding transfers), and category donut chart.
*   **Categories & Flexible Budgets:** Default categories with the option to set budget limits for custom date ranges (not just calendar months).
*   **Instant UI / Background Sync:** Utilize Firestore's offline persistence for an immediate UI feel; syncing happens automatically when online.
*   **PWA Essentials:** Manifest and Service Worker for installability and offline resilience.

## 4. Data Schema (Firestore)

### Collection: `users`
*   `uid`: string (Document ID)
*   `email`: string
*   `displayName`: string
*   `photoURL`: string
*   `defaultCurrency`: string (default "USD")
*   `createdAt`: timestamp

### Collection: `transactions`
*   `id`: string (Document ID)
*   `userId`: string (Reference to user)
*   `type`: string ('expense' | 'income' | 'transfer')
*   `amount`: number
*   `currency`: string (ISO code)
*   `category`: string
*   `paymentMethod`: string ('cash' | 'debit' | 'credit')
*   `note`: string
*   `date`: timestamp
*   `imageUrl`: string (optional)
*   `isAICategorized`: boolean
*   `createdAt`: timestamp

### Collection: `budgets` (Sub-collection under user or root with userId)
*   `userId`: string
*   `categoryId`: string
*   `amountLimit`: number
*   `period`: string (e.g., 'monthly')
*   `createdAt`: timestamp

## 5. Future Considerations (Post-MVP)
*   **AI Receipt Parsing:** Using Gemini Pro Vision to extract data from images.
*   **Recurring Transactions:** Automatic logging for rent/subscriptions.
*   **Data Export:** CSV/PDF export for accounting.

## 6. Infrastructure & Styling
*   **Database:** Firebase Firestore.
*   **Auth:** Firebase Authentication.
*   **Styling:** Tailwind CSS (Recipe 8: Clean Utility / Minimal).
*   **Components:** shadcn/ui.

---

### Additional Points for Consideration:
1.  **AI Trigger:** Should AI categorization happen automatically on every entry, or only when you specifically "Ask AI" to review a transaction?
2.  **Date Range for Budgets:** Do budgets align strictly with calendar months (e.g., 1st to 30th), or should they be flexible (e.g., every 30 days from a start date)?
3.  **Data Security:** Since this involves finances, do you want an extra "Screen Lock" (PIN/Biometric) if the PWA supports it (browser-dependent)?
