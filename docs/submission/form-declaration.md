# Final Form Declaration — StudyShelf English

*(Merged with your Google Form draft — keeping your `1.1`, `1.2`, `2.1` intact and completing/expanding the missing and keyword-only fields)*

---

## Group *
`CC01 - Group Hello World`

## Project name *
`StudyShelf English`

---

## 1.1 Describe your project *
StudyShelf English is a B2C online shop selling physical English-learning books (General English and IELTS, levels A1–C1) directly to individual customers in Vietnam. It does not host third-party sellers. Its difference from a general bookstore is that it helps learners choose books that fit their goal, budget and study time, then lets them check out in one step. It targets Vietnamese university students and early-career adults with limited budgets. The current prototype runs locally in Docker and is exposed through a temporary Cloudflare tunnel. It supports COD and simulated payment only.

## 1.2 BMC - Value Proposition *
Choose books that fit a learning goal, level and requested skills. Keep the whole selection within the learner's book budget and available study time. Explain each recommendation and show prerequisite books and a study order. Buy the selected books through a single checkout.

## 2.1 Revenue model *
A web catalog model within B2C. Revenue comes from direct sales of physical books at listed prices, after discounts. Customers can buy single books or a recommended bundle, priced as the sum of its books less any valid coupon. Recommendations are free. There is no subscription and no seller commission. Shipping is a pass-through amount, not revenue.

## 2.2 Pricing Strategies *
Competitive market-based pricing benchmarked by title, ISBN, and edition; contribution margin check (VND 85,000/order from VND 350,000 avg. revenue and VND 265,000 variable cost); first-order coupon; study-roadmap bundles priced transparently as the sum of included books; Break-even Point (BEP) at 165 orders/month (VND 14,000,000 fixed cost/month) with sensitivity analysis.

## 2.3 Marketing Strategies *
Positioning around affordable, realistic self-study without false exam-score promises. Channels: SEO, student communities, short-form videos, and paid ads (VND 3,000,000/month budget). Acquisition: 30–50 learner controlled pilot and first-order coupon. Retention: saved learning profiles, wishlists, order history, opt-in notifications, and 90-day repeat purchase tracking.

## 2.4 Key performance indicators (KPIs) *
Monthly visitors and storefront conversion rate (3.39% 12-month average), monthly orders and BEP attainment (165 orders/month; monthly profit from Month 4, cumulative break-even at Month 7), revenue growth, average order value (AOV), recommendation-to-order conversion rate, 90-day customer retention rate, and order fulfillment/cancellation rates—measured via database order logs and analytics events.

---

## 4.1 Declare your basic features *
Product management (catalog search, URL-synced CEFR/skill/language/price filters, product details, Admin CRUD), Shopping cart (stock checks), Payment (COD and simulated online payment with server-side quote calculation), Order management (customer order history/cancellation and Admin status updates), Delivery options (standard and express rules), and Security (bcrypt, 1h JWT, DB transactions with row-level locking, checkout idempotency keys, parameterized SQL).

## 4.2 Deploy on website or mobile? *
- **Select:** `website`

## 5.1 Declare your advanced features *
Constraint-aware rule-based recommendation engine: Learning profile (goal, CEFR level, skills, budget, daily study time), multi-objective filtering and scoring (`0.35T + 0.25L + 0.20K + 0.10R + 0.10B`), prerequisite closure with DAG topological ordering and cycle rejection, and bundle feasibility optimization under hard budget/time limits (benchmarked at 184.04 ms average across 20 profiles).

## 5.2 Introducing video *
- **Select:** `Yes`
