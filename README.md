# Al-Quran Tajwid Filter - Frontend

This is the frontend for the Al-Quran Tajwid Filter application, built with React, Vite, and the TanStack ecosystem. It provides a user interface for filtering Quranic verses by Tajwid rules and managing user-specific data like collections and curriculums.

## Tech Stack

- **Framework:** React
- **Build Tool:** Vite
- **Package Manager:** Bun
- **Routing:** TanStack Router
- **State Management (Server):** TanStack Query
- **Styling:** Tailwind CSS with Shadcn UI
- **Authentication:** Supabase

## Prerequisites

- Node.js (LTS version recommended)
- Bun (`npm install -g bun`)

## Quick Start

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd alquran-filtering-app/frontend-tanstack
    ```

2.  **Configure Environment Variables:**
    - Create a `.env` file in the `frontend-tanstack` root directory by copying the example file:
      ```bash
      cp .env.example .env
      ```
    - Fill in the required values in the `.env` file. See the section below for details.

3.  **Install Dependencies:**
    ```bash
    bun install
    ```

4.  **Run the Development Server:**
    ```bash
    bun run dev
    ```
    The application will be available at `http://localhost:5173`.

## Environment Variables

The frontend requires the following environment variables, which should be placed in the `.env` file. See `.env.example` for the required structure.

-   `VITE_SUPABASE_URL`: The URL of your Supabase project.
    -   *Found in: Supabase Dashboard > Project Settings > API > Project URL*
-   `VITE_SUPABASE_ANON_KEY`: The public, anonymous key for your Supabase project.
    -   *Found in: Supabase Dashboard > Project Settings > API > Project API keys*
-   `VITE_API_BASE_URL`: The base URL for the authenticated Go backend API (e.g., `http://localhost:3000`).
-   `VITE_API_PUBLIC_URL`: The base URL for the public Go backend API. For local development, this is typically the same as `VITE_API_BASE_URL`.
-   `VITE_APP_URL`: The URL where the frontend application is running. This is used by Supabase for authentication redirect links (e.g., password reset). For local development, this is `http://localhost:5173`.
