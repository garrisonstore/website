# Garrison Store

An e-commerce platform built with Next.js, Tailwind CSS, and Supabase.

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**
- A **[Supabase](https://supabase.com/)** account for database and authentication
- A **[Resend](https://resend.com/)** account for sending emails

## Setup Instructions

### 1. Install Dependencies
Run the following command to install the required packages:
```bash
npm install
```

### 2. Environment Variables Configuration
Copy the sample environment variables file to create your own configuration file:
```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the necessary keys:
- **Supabase Keys**: Go to your Supabase Project Dashboard -> Settings -> API. Copy the `Project URL`, the `anon` public key, and the `service_role` secret key.
- **Resend API Key**: Retrieve this from your Resend dashboard.
- **Socials and Admin**: Fill in your WhatsApp number, Instagram handle, and the admin email addresses.
- **Site URL**: Keep it as `http://localhost:3000` for local development.

### 3. Run the Development Server
Start the Next.js local development server:
```bash
npm run dev
```

### 4. Open the App
Navigate to [http://localhost:3000](http://localhost:3000) in your browser to see the application running.
