import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, MessageSquareText, Star } from 'lucide-react';
import { feedbackService } from '../../services/feedbackService';
import { useDebounce } from '../../hooks/useDebounce';
import { MEAL_TYPES } from '../../utils/constants';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function ManagementFeedback() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [mealType, setMealType] = useState('All');
  const [rating, setRating] = useState('All');
  const [date, setDate] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await feedbackService.getManagementFeedback({
        search: debouncedSearch,
        mealType,
        rating,
        date,
        sort,
        page,
        limit: 12,
      });
      setItems(data.feedback || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load student feedback.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, mealType, rating, date, sort, page]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, mealType, rating, date, sort]);

  const columns = [
    {
      key: 'id',
      header: 'Feedback ID',
      render: (row) => (
        <span className="font-mono text-xs text-muted">{row._id.slice(-6).toUpperCase()}</span>
      ),
    },
    {
      key: 'meal',
      header: 'Meal',
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.mealId?.name || 'Hostel Meal'}</p>
          <p className="text-xs text-muted">
            {row.submittedBy?.name || 'Anonymous Student'}
          </p>
        </div>
      ),
    },
    { key: 'mealType', header: 'Meal Type' },
    {
      key: 'mealDate',
      header: 'Meal Date',
      render: (row) => formatDate(row.mealDate),
    },
    {
      key: 'overallRating',
      header: 'Overall',
      render: (row) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          <Star size={12} className="fill-accent text-accent" /> {row.overallRating}/5
        </span>
      ),
    },
    { key: 'tasteRating', header: 'Taste', render: (row) => `${row.tasteRating}/5` },
    { key: 'freshnessRating', header: 'Freshness', render: (row) => `${row.freshnessRating}/5` },
    { key: 'hygieneRating', header: 'Hygiene', render: (row) => `${row.hygieneRating}/5` },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'isAnonymous',
      header: 'Privacy',
      render: (row) =>
        row.isAnonymous ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-muted">
            <EyeOff size={12} /> Anonymous
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary-dark">
            <Eye size={12} /> Identified
          </span>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/management/feedback/${row._id}`);
          }}
          className="text-xs font-semibold text-primary hover:underline"
        >
          View Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Feedback"
        subtitle="Review meal ratings and comments. Anonymous submitter identities are automatically protected."
      />

      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search meal or comment..."
          className="lg:col-span-2"
        />
        <FilterDropdown
          value={mealType}
          onChange={setMealType}
          options={['All', ...MEAL_TYPES].map((t) => ({
            value: t,
            label: t === 'All' ? 'All Meal Types' : t,
          }))}
        />
        <FilterDropdown
          value={rating}
          onChange={setRating}
          options={[
            { value: 'All', label: 'All Ratings' },
            { value: '5', label: '5 Stars' },
            { value: '4', label: '4 Stars' },
            { value: '3', label: '3 Stars' },
            { value: '2', label: '2 Stars' },
            { value: '1', label: '1 Star' },
          ]}
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input-field bg-white"
            aria-label="Sort order"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonLoader rows={6} variant="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadFeedback} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No feedback records found"
          description="No student meal reviews match your selected filters."
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            onRowClick={(row) => navigate(`/management/feedback/${row._id}`)}
          />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
