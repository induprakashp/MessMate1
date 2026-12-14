import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  MessageSquareText,
  ShieldAlert,
  Clock,
  SearchCheck,
  CheckCircle2,
  Star,
  AlertTriangle,
  TrendingDown,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { formatDate, formatDateTime, getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import DashboardStatCard from '../../components/DashboardStatCard';
import ComplaintStatusBadge from '../../components/ComplaintStatusBadge';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';

const CHART_COLORS = ['#237A57', '#F59E42', '#3B82F6', '#8B5CF6', '#DC2626', '#10B981'];

export default function ManagementDashboard() {
  const navigate = useNavigate();
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (range === 'custom') {
        if (customStart) params.startDate = customStart;
        if (customEnd) params.endDate = customEnd;
      } else if (range !== 'all') {
        params.range = range;
      }
      const res = await dashboardService.getManagementDashboard(params);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load management analytics.'));
    } finally {
      setLoading(false);
    }
  }, [range, customStart, customEnd]);

  useEffect(() => {
    if (range === 'custom' && !customStart && !customEnd) return;
    loadDashboard();
  }, [loadDashboard, range, customStart, customEnd]);

  const summary = data?.summary || {};
  const charts = data?.charts || {};
  const highlights = data?.highlights || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Management Analytics Dashboard"
        subtitle="Real-time hostel food quality ratings, complaint resolution metrics, and menu insights."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Custom' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  range === opt.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'border border-gray-200 bg-white text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      {range === 'custom' && (
        <div className="card flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">Start Date</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">End Date</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="button" onClick={loadDashboard} className="btn-primary">
            Apply Range
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonLoader rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard
              title="Registered Students"
              value={summary.totalStudents ?? 0}
              subtitle="Active hostel students"
              icon={Users}
              tone="blue"
            />
            <DashboardStatCard
              title="Overall Food Rating"
              value={summary.overallRating ? `${summary.overallRating} / 5` : '0.0 / 5'}
              subtitle={`From ${summary.totalFeedback ?? 0} feedback submissions`}
              icon={Star}
              tone="orange"
              onClick={() => navigate('/management/feedback')}
            />
            <DashboardStatCard
              title="Total Complaints"
              value={summary.totalComplaints ?? 0}
              subtitle={`${summary.resolutionPercentage ?? 0}% resolution rate`}
              icon={ShieldAlert}
              tone="gray"
              onClick={() => navigate('/management/complaints')}
            />
            <DashboardStatCard
              title="Pending Complaints"
              value={summary.pendingComplaints ?? 0}
              subtitle={`${summary.underReviewComplaints ?? 0} Under Review • ${summary.resolvedComplaints ?? 0} Resolved`}
              icon={Clock}
              tone="red"
              onClick={() => navigate('/management/complaints')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardStatCard
              title="Feedback Submissions"
              value={summary.totalFeedback ?? 0}
              icon={MessageSquareText}
              tone="green"
            />
            <DashboardStatCard
              title="Complaints Under Review"
              value={summary.underReviewComplaints ?? 0}
              icon={SearchCheck}
              tone="blue"
            />
            <DashboardStatCard
              title="Resolved Complaints"
              value={summary.resolvedComplaints ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          {/* Charts Row 1 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="mb-4 text-base font-bold text-ink">Daily Feedback Trend</h2>
              {charts.dailyFeedbackTrend?.length ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={charts.dailyFeedbackTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="left" domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="avgRating"
                        name="Avg Rating"
                        stroke="#237A57"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="submissions"
                        name="Submissions"
                        stroke="#F59E42"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-muted">No daily trend data for this range.</p>
              )}
            </div>

            <div className="card">
              <h2 className="mb-4 text-base font-bold text-ink">Average Rating by Meal Type</h2>
              {charts.ratingsByMealType?.some((m) => m.count > 0) ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.ratingsByMealType}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="mealType" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="avgRating" name="Avg Rating (out of 5)" fill="#237A57" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-muted">No meal ratings recorded yet.</p>
              )}
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="mb-4 text-base font-bold text-ink">Complaint Category Distribution</h2>
              {charts.complaintCategoryDistribution?.length ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.complaintCategoryDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis dataKey="category" type="category" width={130} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Complaints" fill="#F59E42" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-muted">No complaints recorded for this range.</p>
              )}
            </div>

            <div className="card">
              <h2 className="mb-4 text-base font-bold text-ink">Complaint Status Distribution</h2>
              {charts.complaintStatusDistribution?.some((s) => s.count > 0) ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.complaintStatusDistribution.filter((s) => s.count > 0)}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {charts.complaintStatusDistribution
                          .filter((s) => s.count > 0)
                          .map((entry, idx) => (
                            <Cell key={entry.status} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-muted">No complaint statuses to chart.</p>
              )}
            </div>
          </div>

          {/* Chart 5: Monthly Quality Trend */}
          <div className="card">
            <h2 className="mb-4 text-base font-bold text-ink">Monthly Food Quality Trend</h2>
            {charts.monthlyQualityTrend?.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.monthlyQualityTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="avgRating" name="Overall" stroke="#237A57" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="avgHygiene" name="Hygiene" stroke="#3B82F6" strokeWidth={2} />
                    <Line type="monotone" dataKey="avgTaste" name="Taste" stroke="#F59E42" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-muted">No monthly rating history yet.</p>
            )}
          </div>

          {/* Highlights & Recent Tables */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <AlertTriangle size={18} className="text-accent" /> Most Reported Issues
              </h3>
              {highlights.mostReportedIssues?.length ? (
                <div className="space-y-2">
                  {highlights.mostReportedIssues.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-ink">{item.category}</span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No complaints reported yet.</p>
              )}
            </div>

            <div className="card space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <TrendingDown size={18} className="text-danger" /> Lowest-Rated Meals
              </h3>
              {highlights.lowestRatedMeals?.length ? (
                <div className="space-y-2">
                  {highlights.lowestRatedMeals.map((m) => (
                    <div
                      key={m.mealId}
                      className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{m.name}</p>
                        <p className="text-xs text-muted">
                          {m.mealType} • {m.reviewCount} review{m.reviewCount === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-danger">
                        {m.avgRating}/5
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No rated meals yet.</p>
              )}
            </div>

            <div className="card space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <Activity size={18} className="text-primary" /> Recent Management Activity
              </h3>
              {data?.recentActivity?.length ? (
                <div className="space-y-2">
                  {data.recentActivity.slice(0, 5).map((act) => (
                    <div key={act._id} className="rounded-xl bg-surface p-3 text-xs">
                      <p className="font-medium text-ink">{act.description}</p>
                      <p className="mt-1 text-muted">
                        {act.managementUserId?.name || 'Manager'} • {formatDateTime(act.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No recent management actions logged.</p>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink">Recent Student Feedback</h3>
                <Link to="/management/feedback" className="text-xs font-semibold text-primary hover:underline">
                  View All
                </Link>
              </div>
              {data?.recentFeedback?.length ? (
                <div className="space-y-2.5">
                  {data.recentFeedback.map((fb) => (
                    <Link
                      key={fb._id}
                      to={`/management/feedback/${fb._id}`}
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface p-3 hover:border-primary/30"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {fb.mealId?.name || fb.mealType}
                        </p>
                        <p className="text-xs text-muted">
                          {fb.submittedBy?.name || 'Student'} • {formatDate(fb.createdAt)}
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                        {fb.overallRating}/5
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No feedback in selected range.</p>
              )}
            </div>

            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink">Recent Complaints</h3>
                <Link to="/management/complaints" className="text-xs font-semibold text-primary hover:underline">
                  Manage All
                </Link>
              </div>
              {data?.recentComplaints?.length ? (
                <div className="space-y-2.5">
                  {data.recentComplaints.map((cmp) => (
                    <Link
                      key={cmp._id}
                      to={`/management/complaints/${cmp._id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface p-3 hover:border-primary/30"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold text-primary">
                          {cmp.complaintNumber}
                        </p>
                        <p className="truncate text-sm font-semibold text-ink">{cmp.title}</p>
                        <p className="text-xs text-muted">
                          {cmp.submittedBy?.name || 'Student'} • {formatDate(cmp.createdAt)}
                        </p>
                      </div>
                      <ComplaintStatusBadge status={cmp.status} />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No complaints in selected range.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
