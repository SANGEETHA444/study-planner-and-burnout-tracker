const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Create achievements
  const achievements = [
    {
      name: 'First Steps',
      description: 'Complete your first study session',
      icon: 'book',
      xpReward: 10,
      condition: 'first_study_session'
    },
    {
      name: 'Consistent Learner',
      description: 'Study for 7 consecutive days',
      icon: 'calendar',
      xpReward: 50,
      condition: 'study_streak_7'
    },
    {
      name: 'Study Marathon',
      description: 'Study for 30 consecutive days',
      icon: 'trophy',
      xpReward: 200,
      condition: 'study_streak_30'
    },
    {
      name: 'Focus Master',
      description: 'Complete 10 focus sessions',
      icon: 'target',
      xpReward: 30,
      condition: 'focus_sessions_10'
    },
    {
      name: 'Task Champion',
      description: 'Complete 25 tasks',
      icon: 'checklist',
      xpReward: 40,
      condition: 'tasks_completed_25'
    },
    {
      name: 'Goal Crusher',
      description: 'Achieve 10 goals',
      icon: 'flag',
      xpReward: 60,
      condition: 'goals_completed_10'
    },
    {
      name: 'Wellness Warrior',
      description: 'Log wellness for 14 consecutive days',
      icon: 'heart',
      xpReward: 45,
      condition: 'wellness_streak_14'
    },
    {
      name: 'Mood Tracker',
      description: 'Log mood for 30 days',
      icon: 'smile',
      xpReward: 35,
      condition: 'mood_logs_30'
    },
    {
      name: 'Burnout Avoider',
      description: 'Maintain low burnout risk for 7 consecutive days',
      icon: 'shield',
      xpReward: 80,
      condition: 'low_burnout_streak_7'
    },
    {
      name: 'Subject Master',
      description: 'Complete all topics in a subject',
      icon: 'graduation-cap',
      xpReward: 100,
      condition: 'subject_completed'
    },
    {
      name: 'Habit Hero',
      description: 'Maintain a 21-day habit streak',
      icon: 'repeat',
      xpReward: 70,
      condition: 'habit_streak_21'
    },
    {
      name: 'Exam Ace',
      description: 'Score 90%+ preparation for an exam',
      icon: 'award',
      xpReward: 150,
      condition: 'exam_prep_90'
    }
  ];

  for (const achievement of achievements) {
    await prisma.achievement.create({
      data: achievement
    });
  }

  console.log('Achievements seeded successfully');

  // Create sample user (for testing)
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash('password123', 12);

  const sampleUser = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      fullName: 'Sample Student',
      email: 'student@example.com',
      password: hashedPassword,
      course: 'Computer Science',
      department: 'Engineering',
      yearSemester: '3rd Year - 1st Semester',
      preferredStudyHours: 8,
      sleepGoal: 8,
      dailyStudyGoal: 4.0,
      studyStreak: 5,
      habitStreak: 3,
      focusStreak: 7,
      totalXP: 250
    }
  });

  console.log('Sample user created/updated');

  // Create sample subjects
  const subjects = [
    {
      subjectName: 'Data Structures & Algorithms',
      subjectCode: 'CS301',
      userId: sampleUser.id
    },
    {
      subjectName: 'Database Management Systems',
      subjectCode: 'CS302',
      userId: sampleUser.id
    },
    {
      subjectName: 'Web Development',
      subjectCode: 'CS303',
      userId: sampleUser.id,
      examDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    }
  ];

  for (const subject of subjects) {
    await prisma.subject.create({
      data: subject
    });
  }

  console.log('Sample subjects created');

  // Create sample topics
  const dbSubject = await prisma.subject.findFirst({
    where: { subjectName: 'Database Management Systems' }
  });

  if (dbSubject) {
    const topics = [
      {
        topicName: 'Introduction to Databases',
        difficulty: 'EASY',
        priority: 'HIGH',
        estimatedHours: 2.0,
        subjectId: dbSubject.id
      },
      {
        topicName: 'SQL Basics',
        difficulty: 'MEDIUM',
        priority: 'HIGH',
        estimatedHours: 3.0,
        subjectId: dbSubject.id
      },
      {
        topicName: 'Database Design',
        difficulty: 'MEDIUM',
        priority: 'MEDIUM',
        estimatedHours: 4.0,
        subjectId: dbSubject.id
      },
      {
        topicName: 'Normalization',
        difficulty: 'HARD',
        priority: 'MEDIUM',
        estimatedHours: 5.0,
        subjectId: dbSubject.id
      },
      {
        topicName: 'Transactions and Concurrency',
        difficulty: 'HARD',
        priority: 'LOW',
        estimatedHours: 6.0,
        subjectId: dbSubject.id
      }
    ];

    for (const topic of topics) {
      await prisma.topic.create({
        data: topic
      });
    }

    console.log('Sample topics created');
  }

  // Create sample tasks
  const tasks = [
    {
      title: 'Complete SQL Assignment',
      description: 'Finish the SQL queries assignment for DBMS class',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      priority: 'HIGH',
      category: 'ASSIGNMENT',
      userId: sampleUser.id
    },
    {
      title: 'Study for Algorithms Quiz',
      description: 'Review sorting and searching algorithms',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      priority: 'MEDIUM',
      category: 'EXAM_PREP',
      userId: sampleUser.id
    },
    {
      title: 'Web Development Project',
      description: 'Complete the React component for the portfolio project',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      priority: 'MEDIUM',
      category: 'ASSIGNMENT',
      userId: sampleUser.id
    }
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: task
    });
  }

  console.log('Sample tasks created');

  // Create sample goals
  const goals = [
    {
      title: 'Study 4 hours daily',
      targetValue: 4.0,
      type: 'DAILY',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      userId: sampleUser.id
    },
    {
      title: 'Complete 5 assignments this week',
      targetValue: 5.0,
      type: 'WEEKLY',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      userId: sampleUser.id
    },
    {
      title: 'Master Database Normalization',
      targetValue: 100.0,
      type: 'MONTHLY',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      userId: sampleUser.id
    }
  ];

  for (const goal of goals) {
    await prisma.goal.create({
      data: goal
    });
  }

  console.log('Sample goals created');

  // Create sample habits
  const habits = [
    {
      name: 'Morning Study Session',
      description: 'Study for 1 hour every morning',
      targetValue: 1,
      userId: sampleUser.id
    },
    {
      name: 'Drink Water',
      description: 'Drink 8 glasses of water daily',
      targetValue: 8,
      userId: sampleUser.id
    },
    {
      name: 'Exercise',
      description: 'Exercise for 30 minutes',
      targetValue: 1,
      userId: sampleUser.id
    }
  ];

  for (const habit of habits) {
    await prisma.habit.create({
      data: habit
    });
  }

  console.log('Sample habits created');

  // Create sample exams
  const exams = [
    {
      examName: 'Midterm Exam - Database Systems',
      subjectId: dbSubject?.id,
      examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      importance: 'HIGH',
      preparationStatus: 65.0,
      userId: sampleUser.id
    },
    {
      examName: 'Quiz - Algorithms',
      examDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      importance: 'MEDIUM',
      preparationStatus: 80.0,
      userId: sampleUser.id
    }
  ];

  for (const exam of exams) {
    await prisma.exam.create({
      data: exam
    });
  }

  console.log('Sample exams created');

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
