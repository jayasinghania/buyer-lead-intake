# Buyer Lead Intake - Next.js & Prisma CRM

A simple but powerful CRM application for managing real estate buyer leads, built with the T3 stack (Next.js App Router, TypeScript, Prisma, and PostgreSQL).

## Features

-   **Lead Management:** Full CRUD (Create, Read, Update, Delete) functionality for buyer leads.
-   **Demo Authentication:** Simple cookie-based authentication for development and demonstration.
-   **Validation:** Robust server-side and client-side validation using Zod.
-   **History Tracking:** Every change to a lead is logged for a complete audit trail.
-   **Concurrency Control:** Prevents users from overwriting each other's edits.
-   **Bulk Operations:** CSV import and export functionality for managing data in bulk.
-   **Unit Tested:** Core validation logic is covered by unit tests using Vitest.

## How to Run Locally

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd buyer-lead-intake
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Copy the `.env.example` file to a new file named `.env` and fill in your database connection string and a JWT secret.
    ```
    DATABASE_URL="postgresql://user:pass@host:port/dbname?schema=public"
    JWT_SECRET="generate-a-long-random-string-for-this"
    ```

4.  **Run the database migration:**
    This will set up your database tables based on the Prisma schema.
    ```bash
    npx prisma migrate dev
    ```

5.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:3000`.

## Demo Usage

-   Navigate to `http://localhost:3000/login` to use the demo login system.
-   The CSV import feature expects a file with headers matching the buyer model (e.g., `fullName`, `phone`, `city`, etc.).
-   The rate limit is a simple in-memory implementation for demonstration purposes and will reset when the server restarts.