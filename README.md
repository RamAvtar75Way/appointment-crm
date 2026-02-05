# Appointment CRM

A comprehensive Customer Relationship Management system for scheduling and managing appointments.

## Project Structure

- **client**: React application (Vite + TypeScript)
- **server**: Node.js Express server (TypeScript)
- **shared-types**: Shared TypeScript definitions used by both client and server

## Getting Started

### Prerequisites

- Node.js (v18+)
- Docker & Docker Compose

### Setup

1. **Install Dependencies**
   ```bash
   # Root
   npm install

   # Client
   cd client
   npm install

   # Server
   cd server
   npm install

   # Shared Types
   cd shared-types
   npm install
   npm run build
   ```

2. **Environment Variables**
   Ensure `.env` files are configured in `server/` and root if necessary.

3. **Run Application**
   ```bash
   # Development Mode (Client & Server)
   npm run dev

   # Docker Mode
   docker-compose up --build
   ```

## Tech Stack

- **Frontend**: React, Material UI, Redux Toolkit, RTK Query, React Hook Form, Zod
- **Backend**: Node.js, Express, Mongoose, Redis, BullMQ
- **Database**: MongoDB, Redis

## Features

- Appointment Scheduling
- Staff Management
- Customer Management
- Waitlist System with automated matching
- Analytics Dashboard
- Role-based Access Control
