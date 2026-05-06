# Smart Study Planner and Burnout Tracker

A comprehensive full-stack web application designed to help students plan their studies, track progress, and prevent academic burnout through intelligent monitoring and personalized recommendations.

## Features

### Core Features
- **Smart Analytics**: Track study patterns, productivity trends, and learning progress
- **Burnout Detection**: Monitor stress levels, sleep patterns, and wellness indicators
- **Goal Management**: Set and track daily, weekly, and monthly study goals
- **Focus Timer**: Pomodoro and custom focus sessions to maximize productivity
- **Study Planning**: Create daily and weekly study schedules
- **Task Management**: Organize assignments, revisions, and exam preparation
- **Mood & Wellness Tracking**: Monitor emotional wellbeing and physical health
- **Subject Management**: Organize subjects, topics, and syllabus progress
- **Exam Preparation**: Track upcoming exams and preparation status
- **Resource Management**: Save and categorize study materials
- **Habit Tracking**: Build and maintain productive study habits
- **Journal & Reflection**: Daily reflection for mental wellbeing
- **Gamification**: Earn XP, badges, and maintain study streaks

### Technical Features
- **Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Real-time Analytics**: Comprehensive charts and visualizations
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM for efficient data management
- **RESTful API**: Well-structured backend with Express.js
- **Modern Frontend**: React with Vite for optimal performance

## Tech Stack

### Frontend
- **React.js** (Vite) - Modern UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **Recharts** - Data visualization library
- **Lucide React** - Beautiful icon library
- **React Hook Form** - Form management with validation
- **Zod** - Schema validation
- **React Hot Toast** - Toast notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Prisma ORM** - Database toolkit
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware
- **Express Rate Limit** - Rate limiting

## Project Structure

```
smart-study-planner/
|
+-- backend/
|   +-- prisma/
|   |   +-- schema.prisma      # Database schema
|   |   +-- seed.js            # Seed data
|   +-- src/
|   |   +-- config/            # Configuration files
|   |   +-- controllers/       # Route controllers
|   |   +-- middleware/        # Custom middleware
|   |   +-- routes/           # API routes
|   |   +-- services/         # Business logic
|   |   +-- utils/            # Helper functions
|   |   +-- app.js            # Express app setup
|   |   +-- server.js         # Server entry point
|   +-- package.json
|   +-- .env.example
|
+-- frontend/
|   +-- src/
|   |   +-- api/              # API utilities
|   |   +-- assets/           # Static assets
|   |   +-- components/       # Reusable components
|   |   |   +-- charts/       # Chart components
|   |   +-- context/          # React context
|   |   +-- hooks/            # Custom hooks
|   |   +-- layouts/          # Page layouts
|   |   +-- pages/            # Page components
|   |   +-- routes/           # Route configuration
|   |   +-- utils/            # Helper functions
|   |   +-- App.jsx            # Main app component
|   |   +-- main.jsx           # App entry point
|   +-- package.json
|   +-- vite.config.js
|   +-- tailwind.config.js
|   +-- index.html
|
+-- README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "Smart Study Planner and Burnout Tracker"
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd backend
npm install
```

#### Environment Variables
Create a `.env` file in the backend directory:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/smart_study_planner?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV="development"

# Email (Optional)
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587

# CORS
FRONTEND_URL="http://localhost:5173"
```

#### Database Setup
1. Create a PostgreSQL database named `smart_study_planner`
2. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
3. Run database migrations:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Seed the database (optional):
   ```bash
   npm run prisma:seed
   ```

#### Start Backend Server
```bash
npm run dev
```

The backend will be running on `http://localhost:5000`

### 3. Frontend Setup

#### Install Dependencies
```bash
cd frontend
npm install
```

#### Environment Variables
Create a `.env` file in the frontend directory:
```env
VITE_API_URL="http://localhost:5000/api"
```

#### Start Frontend Server
```bash
npm run dev
```

The frontend will be running on `http://localhost:5173`

## Usage

### 1. Registration
- Visit `http://localhost:5173`
- Click "Sign up for free"
- Fill in your personal and academic information
- Set your study goals and preferences

### 2. Login
- Use your registered email and password
- Access the dashboard and all features

### 3. Dashboard
- View your study statistics and progress
- Monitor burnout risk levels
- Access quick actions and recent activity

### 4. Study Management
- Add subjects and topics
- Create study plans and schedules
- Log study hours and focus sessions

### 5. Wellness Tracking
- Log daily mood and stress levels
- Track sleep and wellness metrics
- Receive burnout prevention recommendations

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Dashboard
- `GET /api/analytics/dashboard` - Get dashboard analytics
- `GET /api/analytics/study-hours` - Get study hours chart data
- `GET /api/analytics/subject-progress` - Get subject progress data

### Study Management
- `GET /api/subjects` - Get all subjects
- `POST /api/subjects` - Create new subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Tasks & Goals
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/goals` - Get all goals
- `POST /api/goals` - Create new goal

### Wellness & Burnout
- `GET /api/mood-logs` - Get mood logs
- `POST /api/mood-logs` - Create mood log
- `GET /api/wellness-logs` - Get wellness logs
- `POST /api/wellness-logs` - Create wellness log
- `GET /api/burnout/current` - Get current burnout status
- `POST /api/burnout/calculate` - Calculate burnout score

## Database Schema

The application uses a comprehensive relational schema with the following main entities:

- **Users**: Student information and preferences
- **Subjects**: Academic subjects with topics
- **Tasks**: Assignments and to-do items
- **Goals**: Study goals and targets
- **StudyLogs**: Recorded study sessions
- **MoodLogs**: Daily mood tracking
- **WellnessLogs**: Sleep and wellness data
- **BurnoutRecords**: Burnout risk calculations
- **FocusSessions**: Pomodoro and focus sessions
- **Habits**: Personal habit tracking

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Development Scripts

### Backend
- `npm run dev` - Start development server
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed database with sample data
- `npm run prisma:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Deployment

### Backend Deployment
1. Set production environment variables
2. Build the application: `npm run build`
3. Run database migrations: `npx prisma migrate deploy`
4. Start the server: `npm start`

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables for production

## Security Considerations

- JWT tokens are used for authentication
- Passwords are hashed with bcrypt
- Rate limiting is implemented on API endpoints
- CORS is properly configured
- Input validation is performed on all endpoints
- Environment variables are used for sensitive data

## Performance Optimization

- Database queries are optimized with Prisma
- Frontend uses code splitting and lazy loading
- API responses are cached where appropriate
- Images and assets are optimized
- Bundle size is minimized with Vite

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Check DATABASE_URL in .env file
   - Verify database exists and credentials are correct

2. **Prisma Client Generation Error**
   - Run `npx prisma generate`
   - Ensure all dependencies are installed

3. **CORS Issues**
   - Check FRONTEND_URL in backend .env
   - Ensure frontend is running on correct port

4. **Authentication Issues**
   - Verify JWT_SECRET is set
   - Check token expiration settings

### Getting Help
- Check the console for error messages
- Review the API documentation
- Ensure all environment variables are set correctly
- Verify database schema is up to date

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with modern web technologies
- Inspired by student productivity and wellbeing research
- Designed to help students achieve academic success sustainably

## Future Enhancements

- Mobile app development
- Advanced AI-powered recommendations
- Integration with calendar applications
- Collaborative study features
- Advanced analytics and reporting
- Multi-language support
- Dark mode theme
- Offline functionality
