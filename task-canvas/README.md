# Task Canvas - Team Management Platform

Task Canvas is an interactive web application for team management and task planning. It allows visualization of weekly agendas and daily schedules, task management, communication of updates, and user profile administration.

## 🚀 Tech Stack

- **Framework:** Next.js 15 (with App Router)
- **Language:** TypeScript
- **Styles:** Tailwind CSS
- **UI Components:** shadcn/ui
- **State Management:** React Context API
- **Authentication & Database:** Supabase
- **Date Handling:** date-fns
- **Drag & Drop:** @dnd-kit

## 📋 Features

### 1. **Agenda Module** (Home Page)
- Weekly view (Monday to Friday)
- Task filtering by recurring days and specific dates
- Pending task recovery from previous weeks
- User assignment with color coding
- Work schedule visualization (on-site/remote)
- Drag and drop for task reassignment (admin only)
- Active novelties display

### 2. **Timeline Module**
- Daily 24-hour timeline view
- Dynamic user columns based on activity
- Task positioning by time
- Work schedule blocks
- Compressed inactive hours

### 3. **Novelties Module**
- Create and edit announcements
- Date range validity
- Historical view of all novelties

### 4. **User Management**
- User profiles with roles (owner, admin, user)
- Job positions management
- Detailed work schedules by day
- Frequent tasks configuration
- Custom identifier colors

### 5. **Additional Modules**
- **Tasks:** Table view with filters and export
- **Calendar:** Monthly calendar view
- **Admin:** Centralized task creation

## 🛠️ Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd task-canvas
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Set up the database:
- Create a new Supabase project
- Run the SQL schema from `supabase/schema.sql` in the Supabase SQL editor

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```
task-canvas/
├── app/                    # Next.js app router pages
│   ├── page.tsx           # Agenda (home) page
│   ├── timeline/          # Timeline module
│   ├── novedades/         # Novelties module
│   ├── usuarios/          # User management
│   ├── tasks/             # Tasks module
│   ├── calendar/          # Calendar module
│   └── admin/             # Admin module
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── layout/           # Layout components
├── lib/                   # Utility functions and contexts
│   ├── contexts/         # React contexts
│   └── supabase/         # Supabase client config
├── types/                 # TypeScript type definitions
└── supabase/             # Database schema
```

## 🔐 Authentication

The application uses Supabase for authentication. Users must sign in to access the platform. Role-based permissions control access to certain features:

- **Owner/Admin:** Full access to all features
- **User:** Limited access (cannot manage users or access admin features)

## 🎨 Customization

### Theme
Modify the theme colors in `app/globals.css` using CSS variables.

### UI Components
All UI components are based on shadcn/ui and can be customized in the `components/ui` directory.

## 🚀 Deployment

The application can be deployed on Vercel:

1. Push your code to a Git repository
2. Import the project to Vercel
3. Add environment variables
4. Deploy

## 📝 License

[Your License Here]

## 👥 Contributing

[Contributing guidelines if applicable]