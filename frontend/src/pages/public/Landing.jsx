import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FolderKanban,
  MessageSquare,
  ClipboardCheck,
  Award,
  Sparkles,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { projectService } from '../../services/projectService';
import ProjectCard from '../../components/projects/ProjectCard';

const FEATURES = [
  {
    title: 'Community Feed',
    desc: 'Share daily coding milestones, ask academy peers, like posts, and collaborate through comments.',
    icon: Sparkles,
  },
  {
    title: 'Teams & Invitations',
    desc: 'Form skill-matched project teams, send invitations, and manage join requests effortlessly.',
    icon: Users,
  },
  {
    title: 'Projects & Tasks',
    desc: 'Track project lifecycle from planning to completion with task boards and file deliverables.',
    icon: FolderKanban,
  },
  {
    title: 'Real-Time Chat',
    desc: 'Instant direct messages and team channels powered by Socket.IO with live typing indicators.',
    icon: MessageSquare,
  },
  {
    title: 'Mentor Review',
    desc: 'Submit completed builds for structured mentor feedback, changes, or final approval.',
    icon: ClipboardCheck,
  },
  {
    title: 'Project Showcase',
    desc: 'Highlight approved academy builds with live demos, GitHub links, and full project reports.',
    icon: Award,
  },
];

const STEPS = [
  'Register',
  'Profile',
  'Join Team',
  'Build Project',
  'Submit',
  'Mentor Review',
  'Showcase',
];

export default function Landing() {
  const [showcase, setShowcase] = useState([]);

  useEffect(() => {
    projectService
      .getShowcaseProjects()
      .then((data) => setShowcase((data || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#6415A8] via-[#4c0e87] to-[#3D086F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#F47A12] ring-1 ring-white/20">
              <Flame className="h-3.5 w-3.5" /> Academy Collaboration Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Connect. Collaborate.{' '}
              <span className="text-[#F47A12]">Build Together.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-purple-100 sm:text-lg">
              IgniteHub brings students, teams, projects, real-time chat, and mentor
              reviews into one unified workspace — from your first commit to the public
              showcase.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/register" className="btn-accent px-6 py-3 text-base">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/showcase"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                Explore Projects
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-[#21152D] sm:text-3xl">
            How IgniteHub Works
          </h2>
          <p className="mt-2 text-sm text-[#756B80]">
            A clear journey from student onboarding to mentor-approved showcase.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {STEPS.map((step, idx) => (
            <div key={step} className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-bold text-[#6415A8] shadow-xs">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F47A12] text-[11px] text-white">
                  {idx + 1}
                </span>
                {step}
              </div>
              {idx < STEPS.length - 1 && (
                <ArrowRight className="hidden h-4 w-4 text-[#756B80] sm:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-[#21152D] sm:text-3xl">
              Everything Your Academy Needs
            </h2>
            <p className="mt-2 text-sm text-[#756B80]">
              Built for student developers, project teams, and technical mentors.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-purple-100 bg-[#FAF8FD] p-6 transition hover:border-[#6415A8]/40 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3EAFE] text-[#6415A8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#21152D]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#756B80]">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Showcase Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#21152D]">
              Featured Project Showcase
            </h2>
            <p className="mt-1 text-sm text-[#756B80]">
              Mentor-approved student builds ready to explore.
            </p>
          </div>
          <Link to="/showcase" className="btn-secondary">
            View All Showcase <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {showcase.length === 0 ? (
          <div className="card text-center text-sm text-[#756B80]">
            Approved projects will appear here once mentors review team submissions.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {showcase.map((proj) => (
              <ProjectCard
                key={proj.id || proj._id}
                project={proj}
                basePath="/showcase"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
