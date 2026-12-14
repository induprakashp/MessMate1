import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MessageSquareHeart,
  ClipboardList,
  Clock,
  CheckCircle2,
  Star,
  AlertTriangle,
  UtensilsCrossed,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import DashboardStatCard from '../../components/DashboardStatCard';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import StarRating from '../../components/StarRating';
import ComplaintStatusBadge from '../../components/ComplaintStatusBadge';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getStudentDashboard();
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load student dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome back, ${user?.name || 'Student'}`} subtitle="Loading your food quality overview..." />
        <SkeletonLoader rows={4} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const { summary, complaintStatusSummary = [], todayMeals = [], recentFeedback = [], recentComplaints = [] } = data || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${user?.name?.split(' ')[0] || 'Student'}`}
        subtitle={`${user?.hostel || 'Hostel'} • ${user?.studentId || ''} • Track meals, share ratings, and follow complaint updates.`}
        action={
          <>
            <Link to="/student/feedback/new" className="btn-primary">
              <Star size={16} /> Rate Today&apos;s Meal
            </Link>
            <Link to="/student/complaint/new" className="btn-secondary">
              <AlertTriangle size={16} className="text-accent" /> Report Food Issue
            </Link>
          </>
        }
      />

      {/* Summary Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Feedback Submitted"
          value={summary?.totalFeedback ?? 0}
          subtitle={
            summary?.avgRatingGiven
              ? `Avg rating given: ${summary.avgRatingGiven}/5`
              : 'Share your first meal review'
          }
          icon={MessageSquareHeart}
          tone="green"
          onClick={() => navigate('/student/feedback')}
        />
        <DashboardStatCard
          title="Total Complaints"
          value={summary?.totalComplaints ?? 0}
          subtitle="All submitted food issues"
          icon={ClipboardList}
          tone="blue"
          onClick={() => navigate('/student/complaints')}
        />
        <DashboardStatCard
          title="Pending Complaints"
          value={summary?.pendingComplaints ?? 0}
          subtitle="Awaiting management action"
          icon={Clock}
          tone="orange"
          onClick={() => navigate('/student/complaints')}
        />
        <DashboardStatCard
          title="Resolved Complaints"
          value={summary?.resolvedComplaints ?? 0}
          subtitle="Closed by hostel management"
          icon={CheckCircle2}
          tone="green"
          onClick={() => navigate('/student/complaints')}
        />
      </div>

      {/* Today's Menu & Quick Meal Rating */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">Today&apos;s Hostel Menu</h2>
            <p className="text-xs text-muted">Quickly review today&apos;s meals or submit a 5-star rating.</p>
          </div>
          <Link
            to="/student/menu"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Full Menu <ArrowRight size={14} />
          </Link>
        </div>

        {todayMeals.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No menu published for today yet"
            description="Hostel management hasn't added today's meals yet. Check back soon or browse your past feedback."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {todayMeals.map((meal) => (
              <div key={meal._id} className="card flex flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
                      {meal.mealType}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                      <Star size={13} className="fill-accent text-accent" />
                      {meal.avgRating > 0 ? meal.avgRating : 'New'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-bold text-ink">{meal.name}</h3>
                  <p className="mt-1 text-xs text-muted">{meal.servingTime}</p>
                  <p className="mt-2 text-xs text-muted line-clamp-2">
                    {(meal.foodItems || []).join(', ')}
                  </p>
                </div>

                {meal.hasSubmittedFeedback ? (
                  <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-light px-3 py-2 text-xs font-semibold text-primary-dark">
                    <CheckCircle2 size={14} /> Rated {meal.myRating}/5
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(`/student/feedback/new?mealId=${meal._id}`)}
                    className="btn-primary w-full py-2 text-xs"
                  >
                    Rate {meal.mealType}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Complaint Status Summary & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Complaint Status Summary</h2>
            <Link to="/student/complaints" className="text-xs font-semibold text-primary hover:underline">
              Track All Complaints →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {complaintStatusSummary.map((item) => (
              <div
                key={item.status}
                className="rounded-xl border border-gray-100 bg-surface p-3 text-center"
              >
                <p className="text-xl font-bold text-ink">{item.count}</p>
                <p className="mt-1 text-[11px] font-medium text-muted">{item.status}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card flex flex-col justify-between space-y-3">
          <div>
            <h2 className="text-base font-bold text-ink">Average Rating Overview</h2>
            <p className="mt-1 text-xs text-muted">Your overall rating average across meals reviewed.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-primary-light/50 p-4">
            <div className="text-3xl font-extrabold text-primary-dark">
              {summary?.avgRatingGiven ? summary.avgRatingGiven.toFixed(1) : '0.0'}
            </div>
            <div>
              <StarRating value={Math.round(summary?.avgRatingGiven || 0)} readOnly size={16} />
              <p className="mt-1 text-xs text-muted">
                Based on {summary?.totalFeedback || 0} feedback submission
                {summary?.totalFeedback === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/student/feedback/new" className="btn-primary flex-1 py-2 text-xs">
              Submit Feedback
            </Link>
            <Link to="/student/complaints" className="btn-secondary flex-1 py-2 text-xs">
              Track Issues
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Feedback & Recent Complaints */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Feedback</h2>
            <Link to="/student/feedback" className="text-xs font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
          {recentFeedback.length === 0 ? (
            <div className="rounded-xl bg-surface p-6 text-center">
              <p className="text-sm font-medium text-ink">No feedback submitted yet</p>
              <p className="mt-1 text-xs text-muted">Rate a meal to help improve hostel food quality.</p>
              <Link to="/student/feedback/new" className="btn-primary mt-3 px-3.5 py-2 text-xs">
                Submit First Feedback
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentFeedback.map((fb) => (
                <div
                  key={fb._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {fb.mealId?.name || fb.mealType}
                    </p>
                    <p className="text-xs text-muted">
                      {fb.mealType} • {formatDate(fb.mealDate)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StarRating value={fb.overallRating} readOnly size={14} />
                    <p className="mt-0.5 text-xs font-semibold text-ink">{fb.overallRating}/5</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Complaints</h2>
            <Link to="/student/complaints" className="text-xs font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
          {recentComplaints.length === 0 ? (
            <div className="rounded-xl bg-surface p-6 text-center">
              <p className="text-sm font-medium text-ink">No complaints submitted</p>
              <p className="mt-1 text-xs text-muted">
                Spot an issue with hygiene, temperature, or freshness? Report it anytime.
              </p>
              <Link to="/student/complaint/new" className="btn-secondary mt-3 px-3.5 py-2 text-xs">
                Report a Food Issue
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((cmp) => (
                <Link
                  key={cmp._id}
                  to={`/student/complaints/${cmp._id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface p-3 transition hover:border-primary/30"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono font-semibold text-primary">
                      {cmp.complaintNumber}
                    </p>
                    <p className="truncate text-sm font-semibold text-ink">{cmp.title}</p>
                    <p className="text-xs text-muted">{formatDate(cmp.createdAt)}</p>
                  </div>
                  <ComplaintStatusBadge status={cmp.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
