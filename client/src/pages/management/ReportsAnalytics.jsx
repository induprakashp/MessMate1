import { useCallback, useEffect, useState } from 'react';
import { Download, Printer, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { useToast } from '../../hooks/useToast';
import { downloadBlobFile } from '../../utils/csvExport';
import { getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';

export default function ReportsAnalytics() {
  const { success, error: showError } = useToast();
  const [range, setRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState('');

  const buildParams = useCallback(() => {
    const params = {};
    if (range === 'custom') {
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
    } else if (range !== 'all') {
      params.range = range;
    }
    return params;
  }, [range, startDate, endDate]);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getRatingsReport(buildParams());
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to generate analytics report.'));
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    if (range === 'custom' && !startDate && !endDate) return;
    loadReport();
  }, [loadReport, range, startDate, endDate]);

  const handleExportFeedbackCsv = async () => {
    setExporting('feedback');
    try {
      const blob = await dashboardService.downloadFeedbackCsv(buildParams());
      downloadBlobFile(blob, `messmate-feedback-report-${new Date().toISOString().slice(0, 10)}.csv`);
      success('Feedback CSV exported successfully.');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to export feedback CSV.'));
    } finally {
      setExporting('');
    }
  };

  const handleExportComplaintsCsv = async () => {
    setExporting('complaints');
    try {
      const blob = await dashboardService.downloadComplaintsCsv(buildParams());
      downloadBlobFile(blob, `messmate-complaints-report-${new Date().toISOString().slice(0, 10)}.csv`);
      success('Complaints CSV exported successfully.');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to export complaints CSV.'));
    } finally {
      setExporting('');
    }
  };

  const summary = data?.summary || {};
  const charts = data?.charts || {};
  const categoryData = summary.categoryAverages
    ? [
        { name: 'Taste', score: summary.categoryAverages.taste },
        { name: 'Temperature', score: summary.categoryAverages.temperature },
        { name: 'Freshness', score: summary.categoryAverages.freshness },
        { name: 'Hygiene', score: summary.categoryAverages.hygiene },
        { name: 'Quantity', score: summary.categoryAverages.quantity },
        { name: 'Satisfaction', score: summary.categoryAverages.satisfaction },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Food quality benchmarks, category performance, complaint resolution statistics, and CSV exports."
        action={
          <>
            <button
              type="button"
              onClick={handleExportFeedbackCsv}
              disabled={exporting === 'feedback'}
              className="btn-secondary"
            >
              <Download size={15} />
              {exporting === 'feedback' ? 'Exporting...' : 'Export Feedback CSV'}
            </button>
            <button
              type="button"
              onClick={handleExportComplaintsCsv}
              disabled={exporting === 'complaints'}
              className="btn-primary"
            >
              <Download size={15} />
              {exporting === 'complaints' ? 'Exporting...' : 'Export Complaints CSV'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary print:hidden"
            >
              <Printer size={15} /> Print Summary
            </button>
          </>
        }
      />

      {/* Date Filter Bar */}
      <div className="card flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
            { id: 'custom', label: 'Custom Range' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                range === opt.id
                  ? 'bg-primary text-white'
                  : 'border border-gray-200 bg-white text-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {range === 'custom' && (
          <div className="flex flex-wrap items-end gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field w-auto"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field w-auto"
            />
            <button type="button" onClick={loadReport} className="btn-primary py-2 text-xs">
              Apply
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadReport} />
      ) : (
        <>
          {/* Executive Summary Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card">
              <p className="text-xs font-semibold uppercase text-muted">Overall Food Rating</p>
              <p className="mt-2 text-3xl font-bold text-primary-dark">
                {summary.overallRating || 0} / 5
              </p>
              <p className="mt-1 text-xs text-muted">{summary.totalFeedback || 0} reviews</p>
            </div>
            <div className="card">
              <p className="text-xs font-semibold uppercase text-muted">Total Complaints</p>
              <p className="mt-2 text-3xl font-bold text-ink">{summary.totalComplaints || 0}</p>
              <p className="mt-1 text-xs text-muted">{summary.pendingComplaints || 0} pending</p>
            </div>
            <div className="card">
              <p className="text-xs font-semibold uppercase text-muted">Resolution Rate</p>
              <p className="mt-2 text-3xl font-bold text-primary">
                {summary.resolutionPercentage || 0}%
              </p>
              <p className="mt-1 text-xs text-muted">{summary.resolvedComplaints || 0} resolved</p>
            </div>
            <div className="card">
              <p className="text-xs font-semibold uppercase text-muted">Hygiene Average</p>
              <p className="mt-2 text-3xl font-bold text-ink">
                {summary.categoryAverages?.hygiene || 0} / 5
              </p>
              <p className="mt-1 text-xs text-muted">Kitchen & dining cleanliness</p>
            </div>
          </div>

          {/* Category-wise Rating Analysis + Meal-wise Comparison */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-ink">
                <BarChart3 size={18} className="text-primary" /> Category-Wise Rating Analysis
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" name="Average Score" fill="#237A57" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h2 className="mb-4 text-base font-bold text-ink">Meal-Wise Rating Comparison</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.ratingsByMealType || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="mealType" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgRating" name="Avg Rating" fill="#F59E42" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Monthly Trend */}
          <div className="card">
            <h2 className="mb-4 text-base font-bold text-ink">Quality Trend Over Time</h2>
            {charts.monthlyQualityTrend?.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.monthlyQualityTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="avgRating" name="Overall Rating" stroke="#237A57" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="avgHygiene" name="Hygiene" stroke="#3B82F6" strokeWidth={2} />
                    <Line type="monotone" dataKey="avgTaste" name="Taste" stroke="#F59E42" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-muted">No trend data available for this period.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
