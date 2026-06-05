# SCANMS — Smart Campus Announcement & Notification Management System

> **BIL 3204 — Software Architecture & Design | Final Project**

A full-stack web application implementing **Observer**, **Factory**, and **Singleton** design patterns in a strict 4-layer architecture.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 + React 18 + TypeScript + Tailwind CSS |
| **Backend** | Node.js + Express + TypeScript |
| **Database** | MySQL 8.0 (XAMPP) |
| **ORM** | Prisma |
| **Auth** | JWT + bcrypt |
| **Validation** | Zod |

---

## 📐 Design Patterns Implemented

### 1. 🔭 Observer Pattern
**Purpose**: When an announcement is published, all registered users whose role matches the announcement's target roles are automatically notified.

| Role | Class | Location |
|------|-------|----------|
| Subject Interface | `IAnnouncementPublisher` | `src/domain/patterns/observer/IAnnouncementPublisher.ts` |
| Concrete Subject | `AnnouncementPublisher` | `src/domain/patterns/observer/AnnouncementPublisher.ts` |
| Observer Interface | `IObserver` | `src/domain/patterns/observer/IObserver.ts` |
| Concrete Observer A | `StudentObserver` | `src/domain/patterns/observer/StudentObserver.ts` |
| Concrete Observer B | `TeacherObserver` | `src/domain/patterns/observer/TeacherObserver.ts` |

### 2. 🏭 Factory Pattern
**Purpose**: Centralize creation of announcement and notification objects so client code never directly instantiates concrete classes.

**AnnouncementFactory** (`src/domain/patterns/factory/announcement/AnnouncementFactory.ts`):
- `'EXAM'` → `ExamAnnouncement`
- `'EVENT'` → `EventAnnouncement`
- `'FOOD_MENU'` → `FoodMenuAnnouncement`
- `'LIBRARY'` → `LibraryAnnouncement`

**NotificationFactory** (`src/domain/patterns/factory/notification/NotificationFactory.ts`):
- `'EMAIL'` → `EmailNotification` — Logs `📧 Sending EMAIL to <email>: <message>`
- `'SMS'` → `SMSNotification` — Logs `📱 Sending SMS to <phone>: <message>`
- `'PUSH'` → `PushNotification` — Logs `🔔 Sending PUSH to <deviceToken>: <message>`

### 3. 🔒 Singleton Pattern
**Purpose**: Ensure the Logger has exactly one instance throughout the application lifetime.

**Logger** (`src/infrastructure/logger/Logger.ts`):
```typescript
const logger = Logger.getInstance(); // Always returns the same instance
logger.info('message');
logger.warn('message');
logger.error('message');
```
Logs to: `console` + `logs/app.log` + `system_logs` database table.

---

## 🏛️ Layered Architecture

```
Presentation Layer  →  Express Routes + Middleware (src/presentation/)
Application Layer   →  Services: UserService, AnnouncementService, NotificationService (src/application/)
Domain Layer        →  Entities, Interfaces, Patterns: Observer, Factory (src/domain/)
Infrastructure Layer→  Prisma Client, Repositories, Logger Singleton (src/infrastructure/)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v20+
- **XAMPP** (MySQL 8.0 running on port 3306)
- **npm** v9+

---

### Step 1: Start MySQL via XAMPP
1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL**
3. Open phpMyAdmin: `http://localhost/phpmyadmin`
4. Create a new database named **`scanms`**

---

### Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations (creates all tables)
npx prisma migrate dev --name init

# Seed the database with test users and sample data
npx prisma db seed

# Start the backend development server
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 3: Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the frontend development server
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

### Step 4: Access the Application

Open your browser and navigate to: **http://localhost:3000**

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@campus.edu | admin123 |
| **Student 1** | student1@campus.edu | student123 |
| **Student 2** | student2@campus.edu | student123 |
| **Teacher** | teacher1@campus.edu | teacher123 |

---

## 📁 Project Structure

```
Scanms/
├── backend/
│   ├── src/
│   │   ├── presentation/          # Presentation Layer
│   │   │   ├── routes/            # Express route handlers
│   │   │   └── middleware/        # Auth, Role, Error middleware
│   │   ├── application/           # Application Layer (Services)
│   │   │   ├── AnnouncementService.ts
│   │   │   ├── UserService.ts
│   │   │   └── NotificationService.ts
│   │   ├── domain/                # Domain Layer
│   │   │   ├── entities/
│   │   │   ├── interfaces/
│   │   │   └── patterns/
│   │   │       ├── observer/      # Observer Pattern
│   │   │       └── factory/       # Factory Pattern
│   │   └── infrastructure/        # Infrastructure Layer
│   │       ├── database/          # Prisma client
│   │       ├── repositories/      # Data access objects
│   │       └── logger/            # Singleton Logger
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── logs/                      # Auto-created log files
│   └── .env
└── frontend/
    ├── app/                       # Next.js App Router pages
    │   ├── login/
    │   ├── register/
    │   └── dashboard/
    │       ├── announcements/
    │       ├── notifications/
    │       ├── profile/
    │       └── admin/
    ├── components/                # Reusable UI components
    ├── lib/                       # API client & auth helpers
    └── types/                     # TypeScript type definitions
```

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register (Student/Teacher) |
| POST | `/api/auth/login` | No | Login & get JWT |
| GET | `/api/auth/me` | Yes | Current user |

### Users (Admin)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:id` | Admin/Self | User details |
| PATCH | `/api/users/:id/preferences` | Self | Update notification channels |
| DELETE | `/api/users/:id` | Admin | Delete user |

### Announcements
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/announcements` | Yes | List announcements |
| GET | `/api/announcements/:id` | Yes | Announcement detail |
| POST | `/api/announcements` | Admin/Teacher | Create (uses AnnouncementFactory) |
| PATCH | `/api/announcements/:id` | Admin/Teacher | Update draft |
| POST | `/api/announcements/:id/publish` | Admin/Teacher | **Triggers Observer** |
| DELETE | `/api/announcements/:id` | Admin/Teacher | Delete draft |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | Yes | Own notification history |
| GET | `/api/notifications/all` | Admin | System-wide notifications |

### System Logs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/logs` | Admin | Logger singleton output |

---

## 🔄 Observer Pattern Flow

When `POST /api/announcements/:id/publish` is called:

```
AnnouncementService.publish(id)
    ↓
AnnouncementRepository.publish(id) → marks PUBLISHED in DB
    ↓
AnnouncementPublisher.attach(StudentObserver(user1))
AnnouncementPublisher.attach(StudentObserver(user2))
AnnouncementPublisher.attach(TeacherObserver(teacher1))
    ↓
AnnouncementPublisher.publish(announcement)
    ↓
For each Observer → observer.update(announcement)
    ↓
StudentObserver.update():
  - Checks affectedRoles includes 'STUDENT'
  - Fetches user's preferences (EMAIL, PUSH)
  - NotificationFactory.create('EMAIL', user, message) → EmailNotification.send()
  - NotificationFactory.create('PUSH', user, message) → PushNotification.send()
  - Persists to notifications table
```

Console output example:
```
📧 Sending EMAIL to alice@campus.edu: [SCANMS] EXAM: Midterm Exam...
🔔 Sending PUSH to student1-device-token-001: [SCANMS] EXAM: Midterm Exam...
📱 Sending SMS to +1-555-0102: [SCANMS] EXAM: Midterm Exam...
```

---

## 🎨 Frontend Features

- **Dark glassmorphism UI** with Inter font
- **Role-based navigation** (Admin/Student/Teacher)
- **Quick Login** demo buttons on login page
- **Announcement cards** with type-specific colors and metadata
- **Channel selector** for notification preferences
- **System log viewer** (admin only, showing Logger output)
- **Responsive** — works on desktop (1280px+) and tablet (768px+)
- **Toast notifications** for all user actions
- **Loading states** and error handling throughout

---

## 🔒 Security

- Passwords hashed with **bcrypt** (cost factor 10)
- JWT tokens expire in **24 hours**
- All API routes (except `/auth/register` and `/auth/login`) require a valid Bearer token
- Role-based middleware enforces access control on every protected route
- Prisma ORM prevents SQL injection via parameterized queries

---

## 🧪 Resetting the Database

To start fresh:
```bash
cd backend
npx prisma migrate reset
npx prisma db seed
```

---

## 📝 Environment Variables

### backend/.env
```env
DATABASE_URL="mysql://root:@localhost:3306/scanms"
JWT_SECRET="scanms-super-secret-jwt-key-2024"
JWT_EXPIRES_IN="24h"
PORT=5000
NODE_ENV=development
```

### frontend/.env.local
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
