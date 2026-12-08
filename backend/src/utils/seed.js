require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../modules/users/user.model');
const Team = require('../modules/teams/team.model');
const Project = require('../modules/projects/project.model');
const Task = require('../modules/tasks/task.model');
const Post = require('../modules/community/post.model');
const Review = require('../modules/reviews/review.model');

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Team.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Post.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const [admin, mentor, kartik, aman, mahak] = await User.create([
    {
      name: 'Academy Admin',
      email: 'admin@ignitehub.dev',
      password: 'Password123',
      role: 'ADMIN',
      bio: 'IgniteHub platform administrator',
      skills: ['Operations', 'Governance'],
    },
    {
      name: 'Dr. Priya Nair',
      email: 'mentor@ignitehub.dev',
      password: 'Password123',
      role: 'MENTOR',
      bio: 'Senior Full-Stack Architect & Academy Mentor',
      skills: ['Node.js', 'System Design', 'React', 'MongoDB'],
      linkedin: 'https://linkedin.com/in/priya-nair',
    },
    {
      name: 'Kartik Sharma',
      email: 'kartik@ignitehub.dev',
      password: 'Password123',
      role: 'STUDENT',
      bio: 'Building scalable backend APIs and real-time systems.',
      skills: ['Node.js', 'Express.js', 'MongoDB', 'Socket.IO'],
      github: 'https://github.com/kartik-sharma',
    },
    {
      name: 'Aman Verma',
      email: 'aman@ignitehub.dev',
      password: 'Password123',
      role: 'STUDENT',
      bio: 'Frontend developer focused on clean React UX.',
      skills: ['React', 'Tailwind CSS', 'TypeScript'],
      github: 'https://github.com/aman-verma',
    },
    {
      name: 'Mahak Gupta',
      email: 'mahak@ignitehub.dev',
      password: 'Password123',
      role: 'STUDENT',
      bio: 'Full-stack builder & UI enthusiast.',
      skills: ['React', 'Node.js', 'UI/UX'],
    },
  ]);

  const team = await Team.create({
    name: 'Backend Warriors',
    description: 'Building the core IgniteHub academy collaboration platform.',
    leaderId: kartik._id,
    members: [kartik._id, aman._id, mahak._id],
    requiredSkills: ['Node.js', 'MongoDB', 'React'],
    maxMembers: 5,
  });

  const approvedProject = await Project.create({
    name: 'IgniteHub Platform',
    description:
      'Academy-focused student collaboration platform with teams, tasks, real-time chat, and mentor review.',
    teamId: team._id,
    ownerId: kartik._id,
    technologies: ['Node.js', 'Express.js', 'MongoDB', 'React', 'Socket.IO'],
    githubUrl: 'https://github.com/ignitehub/ignite-connect',
    liveUrl: 'https://ignitehub-demo.example.com',
    status: 'APPROVED',
    progress: 100,
    deadline: new Date('2026-12-20'),
    reportSummary: {
      problemStatement:
        'Students lacked a unified place to form teams, track tasks, chat in real time, and get structured mentor reviews.',
      objectives:
        'Provide a single academy workspace combining community feed, team management, project reports, and mentor approval.',
      implementationSummary:
        'Built a modular Express + MongoDB backend with JWT auth, Socket.IO chat, and a purple/orange React dashboard.',
      keyFeatures: [
        'JWT role-based authentication',
        'Real-time Socket.IO direct & team chat',
        'Task Kanban & project file uploads',
        'Mentor review queue & public showcase',
      ],
      outcome: 'Approved by mentor and featured in the IgniteHub Showcase.',
    },
  });

  const submittedProject = await Project.create({
    name: 'Campus Study Tracker',
    description:
      'Collaborative study planner and peer accountability tracker for academy cohorts.',
    teamId: team._id,
    ownerId: aman._id,
    technologies: ['React', 'Node.js', 'MongoDB'],
    githubUrl: 'https://github.com/ignitehub/study-tracker',
    status: 'SUBMITTED',
    progress: 85,
    deadline: new Date('2026-12-28'),
  });

  await Task.create([
    {
      projectId: approvedProject._id,
      title: 'Implement JWT Auth & User Profile',
      description: 'Register, login, bcrypt hashing, and /api/users/me endpoints.',
      assignedTo: kartik._id,
      createdBy: kartik._id,
      priority: 'HIGH',
      status: 'COMPLETED',
    },
    {
      projectId: submittedProject._id,
      title: 'Build Kanban Task Board UI',
      description: 'Allow drag-free status updates across TODO, IN_PROGRESS, REVIEW, COMPLETED.',
      assignedTo: aman._id,
      createdBy: aman._id,
      priority: 'MEDIUM',
      status: 'REVIEW',
    },
  ]);

  await Review.create({
    projectId: approvedProject._id,
    mentorId: mentor._id,
    status: 'APPROVED',
    feedback: 'Clean modular architecture, strong API validation, and well-structured project report.',
  });

  await Post.create([
    {
      authorId: kartik._id,
      content: 'Excited to ship the IgniteHub backend with Socket.IO real-time chat and Swagger docs!',
    },
    {
      authorId: aman._id,
      content: 'Just wrapped up the Purple + Orange UI theme for our React frontend. Looking super crisp!',
    },
  ]);

  console.log('Seeded IgniteHub database successfully.');
  console.log('Demo accounts (password: Password123):');
  console.log('  Student: kartik@ignitehub.dev');
  console.log('  Mentor:  mentor@ignitehub.dev');
  console.log('  Admin:   admin@ignitehub.dev');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
