import { Link } from 'react-router-dom';
import {
  Star,
  ShieldCheck,
  ClipboardCheck,
  BarChart3,
  ArrowRight,
  UtensilsCrossed,
  Camera,
  MessageSquareText,
  CheckCircle2,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../hooks/useAuth';

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardPath =
    user?.role === 'management' ? '/management/dashboard' : '/student/dashboard';

  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-gray-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo to="/" />
          <div className="flex items-center gap-2.5 sm:gap-3">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary">
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  to="/management/login"
                  className="hidden text-sm font-medium text-muted transition hover:text-primary sm:inline-block"
                >
                  Management Login
                </Link>
                <Link to="/login" className="btn-secondary px-3.5 py-2 text-xs sm:text-sm">
                  Student Login
                </Link>
                <Link to="/register" className="btn-primary px-3.5 py-2 text-xs sm:text-sm">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3.5 py-1 text-xs font-semibold text-primary-dark">
              <UtensilsCrossed size={14} /> Student-Driven Hostel Food Quality Platform
            </span>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              Better Hostel Meals Through{' '}
              <span className="text-primary">Transparent Feedback</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              MessMate bridges the gap between hostel students and mess management. Rate daily
              breakfast, lunch, snacks, and dinner, report hygiene or quality concerns with photo
              evidence, and track every resolution step in real time.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register" className="btn-primary px-6 py-3 text-sm sm:text-base">
                Student Registration <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3 text-sm sm:text-base">
                Student Login
              </Link>
            </div>
            <p className="text-xs text-muted">
              Are you a mess supervisor or hostel warden?{' '}
              <Link to="/management/login" className="font-semibold text-primary hover:underline">
                Sign in to Management Portal →
              </Link>
            </p>
          </div>

          {/* Stitch-inspired Food Monitoring Preview Card */}
          <div className="relative">
            <div className="rounded-3xl border border-primary/15 bg-white p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Today&apos;s Lunch Quality
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold text-ink">
                    North Indian Wholesome Thali
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-sm font-bold text-primary-dark">
                  <Star size={15} className="fill-accent text-accent" /> 4.5 / 5
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Hygiene Score', value: '4.7 / 5', badge: 'Excellent' },
                  { label: 'Freshness', value: '4.5 / 5', badge: 'Verified' },
                  { label: 'Temperature', value: '4.2 / 5', badge: 'Warm' },
                  { label: 'Resolved Issues', value: '92%', badge: 'Tracked' },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-gray-100 bg-surface p-3.5"
                  >
                    <p className="text-xs font-medium text-muted">{metric.label}</p>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-lg font-bold text-ink">{metric.value}</span>
                      <span className="text-[11px] font-semibold text-primary">
                        {metric.badge}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-primary/20 bg-primary-light/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary-dark">
                    Complaint #MM-20261213-A101
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-primary">
                    Resolved
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-ink">
                  &ldquo;Replaced faulty counter warmers before morning breakfast service.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-y border-gray-200/70 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Why Hostels Use MessMate</h2>
            <p className="mt-2 text-sm text-muted">
              Practical accountability built for hostel students and mess supervisors.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Star,
                title: 'Category-Wise Ratings',
                desc: 'Rate taste, temperature, freshness, hygiene, quantity, and overall satisfaction per meal.',
              },
              {
                icon: Camera,
                title: 'Photo Evidence',
                desc: 'Attach clear photographs when reporting quality issues or hygiene concerns.',
              },
              {
                icon: ShieldCheck,
                title: 'Anonymous Option',
                desc: 'Submit honest feedback or complaints without revealing your identity to management.',
              },
              {
                icon: BarChart3,
                title: 'Actionable Analytics',
                desc: 'Management monitors meal-wise trends, lowest-rated dishes, and resolution metrics.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-gray-100 bg-surface p-5">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">How MessMate Works</h2>
          <p className="mt-2 text-sm text-muted">Three simple steps from dining table to resolution.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: UtensilsCrossed,
              title: "Check Today's Menu & Rate",
              desc: 'View daily Breakfast, Lunch, Snacks, and Dinner items and submit structured 5-star ratings.',
            },
            {
              step: '02',
              icon: ClipboardCheck,
              title: 'Report Issues With Proof',
              desc: 'Log a categorized food complaint with an optional photo and get a unique tracking number.',
            },
            {
              step: '03',
              icon: MessageSquareText,
              title: 'Track Status & Responses',
              desc: 'Follow progress from Pending to Under Review, In Progress, and Resolved with management replies.',
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="card relative">
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                  <Icon size={18} />
                </span>
                <span className="text-2xl font-extrabold text-primary/20">{step}</span>
              </div>
              <h3 className="text-base font-bold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl bg-primary px-6 py-8 text-white sm:flex-row sm:px-10">
          <div>
            <h3 className="text-xl font-bold">Ready to improve your hostel dining experience?</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-light">
              <CheckCircle2 size={16} /> Free for students • Instant complaint tracking
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary-dark shadow-sm transition hover:bg-primary-light"
            >
              Get Started <ArrowRight size={16} />
            </Link>
            <Link
              to="/management/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Management Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-bold text-ink">MessMate</span>
            <span>• Student-Driven Hostel Food Quality Monitoring Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-primary">
              Student Login
            </Link>
            <Link to="/register" className="hover:text-primary">
              Student Register
            </Link>
            <Link to="/management/login" className="hover:text-primary">
              Management Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
