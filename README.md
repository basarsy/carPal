# Car Maintenance Assistant 🚗

A modern web application helping car owners with maintenance tasks, parts identification, and step-by-step repair guides.

## 📸 Application Preview

### Landing Page
![Landing Page](images/index.png)
*Clean and modern landing page with hero section, featuring popular maintenance tasks and supported vehicle brands*

### User Dashboard
![Dashboard](images/dashboard.png)
*Personalized dashboard showing your vehicles, quick actions, and recommended maintenance tasks specific to your car*

### Browse Maintenance Tasks
![Browse Tasks](images/browsetasks.png)
*Comprehensive task library with advanced filtering by category, difficulty level, and time estimates*

### Vehicle Management
![My Garage](images/caradd.gif)
*Manage your vehicles in the garage - add, edit, and view compatible maintenance tasks for each car*

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Database
Make sure PostgreSQL is running, then:
```bash
npm run db:push    # Create tables
npm run db:seed    # Add sample data
```

### 3. Start Development
```bash
# Option 1: Run both frontend and backend together
npm run dev:all

# Option 2: Run separately (recommended)
npm run server     # Terminal 1 - Backend (port 3001)
npm run dev        # Terminal 2 - Frontend (port 8080)
```

### 4. Open Your App
- **Frontend**: http://localhost:8080
- **Backend**: http://localhost:3001
- **Database GUI**: `npm run db:studio` → http://localhost:5555

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + shadcn/ui
- React Router
- tRPC Client

**Backend:**
- Express + tRPC
- PostgreSQL + Prisma ORM
- JWT Authentication
- bcrypt + jsonwebtoken

---

## 📝 Available Scripts

```bash
# Development
npm run dev              # Start frontend (port 8080)
npm run server           # Start backend (port 3001)
npm run dev:all          # Start both together

# Database
npm run db:push          # Update database schema
npm run db:seed          # Seed with sample data
npm run db:studio        # Open visual database editor

# Build
npm run build            # Build for production
npm run preview          # Preview production build
```

---

## 🎯 Current State

✅ **Backend**: Fully functional with PostgreSQL database  
✅ **API**: 20+ tRPC endpoints with type safety  
✅ **Auth**: JWT authentication system  
✅ **Database**: Seeded with 5 tasks, 3 vehicles, parts, and tools  
⚠️ **Frontend Pages**: Need to be updated to use real API (currently using old patterns)

**Next Step:** Update frontend pages to connect to the backend API.  
See [Page Migration Guide](docs/PAGE_MIGRATION_GUIDE.md) for examples.

---

## 📊 What's in the Database

**Vehicles:**
- 2020 Honda Civic (LX, Sport)
- 2018 Toyota Camry (LE)
- 2019 Ford F-150 (XLT)

**Tasks:**
- Oil Change (Easy, 30 min)
- Replace Brake Pads (Medium, 60 min)
- Air Filter Replacement (Easy, 10 min)
- Battery Replacement (Easy, 20 min)
- Tire Rotation (Medium, 45 min)

Each task includes:
- Step-by-step instructions with warnings
- Required parts with multiple brands
- Required tools
- Safety information

---

## 🔑 Environment Variables

### Backend (`.env`)
```env
DATABASE_URL="postgresql://postgres:admin123@localhost:5432/carApp"
JWT_SECRET="your-secret-key"
PORT=3001
APP_URL="http://localhost:8080"
```

### Frontend (`.env.local`)
```env
VITE_API_URL=http://localhost:3001/trpc
```

---

## 🔌 API Endpoints

The backend provides type-safe tRPC endpoints:

**Authentication:**
- `auth.register` - Create account
- `auth.login` - Sign in
- `auth.logout` - Sign out

**Vehicles:**
- `vehicle.getMakes` - List car brands
- `vehicle.getModels` - Models by make
- `vehicle.getGarage` - User's vehicles
- `vehicle.addToGarage` - Add vehicle

**Tasks:**
- `task.getAll` - List all tasks
- `task.getBySlug` - Get task details
- `task.search` - Search tasks

[Full API Reference →](docs/BACKEND_INTEGRATION.md#api-endpoints)

---

## 💡 Usage Example

```typescript
import { trpc } from '@/lib/trpc';

function TasksPage() {
  // Automatically typed!
  const { data: tasks, isLoading } = trpc.task.getAll.useQuery();
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {tasks?.map(task => (
        <div key={task.id}>{task.title}</div>
      ))}
    </div>
  );
}
```

---

## 🧪 Testing

```bash
# Check backend health
curl http://localhost:3001/health

# View database
npm run db:studio

# Test API endpoints
# Open http://localhost:3001/trpc in browser
```

---

## 📁 Project Structure

```
auto-guide-pal/
├── docs/                       # Documentation
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Sample data
├── server/
│   ├── index.ts               # Express server
│   ├── lib/                   # Prisma, tRPC config
│   └── routers/               # API endpoints
├── src/
│   ├── components/            # React components
│   ├── pages/                 # Route pages
│   ├── lib/
│   │   └── trpc.ts           # tRPC client
│   └── hooks/
│       └── useAuth.tsx       # Authentication hook
├── .env                       # Backend config
├── .env.local                 # Frontend config
└── package.json
```

---

## 🚨 Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify DATABASE_URL in `.env`
- Run `npm install`

**"Cannot find module" errors?**
```bash
npm install
```

**Database connection errors?**
```bash
# Create database if it doesn't exist
psql -U postgres
CREATE DATABASE carApp;
\q

# Then push schema
npm run db:push
npm run db:seed
```

**Frontend can't connect?**
- Ensure backend is running on port 3001
- Check VITE_API_URL in `.env.local`

[More troubleshooting →](docs/BACKEND_INTEGRATION.md#troubleshooting)

---

## 🚀 Deployment

**Recommended:**
- **Backend**: Railway.app or Render.com
- **Database**: Neon.tech or Supabase
- **Frontend**: Vercel

See [deployment guide](docs/BACKEND_INTEGRATION.md#production-checklist) for details.

---

## 📖 Learn More

- [Backend Integration Guide](docs/BACKEND_INTEGRATION.md) - Complete API reference
- [Page Migration Guide](docs/PAGE_MIGRATION_GUIDE.md) - Update your pages
- [Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md) - Architecture details

---

## 🤝 Contributing

This is a private project. For major changes, please open an issue first.

---

## 📄 License

Private and proprietary.

---

**Built using React, Express, tRPC, Prisma, and PostgreSQL**
