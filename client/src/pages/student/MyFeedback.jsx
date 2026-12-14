import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareHeart, Plus, EyeOff } from 'lucide-react';
import { feedbackService } from '../../services/feedbackService';
import { useDebounce } from '../../hooks/useDebounce';
import { MEAL_TYPES } from '../../utils/constants';
import { formatDate, formatDateTime, getApiErrorMessage, resolveImageUrl } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import FeedbackCard from '../../components/FeedbackCard';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import StarRating from '../../components/StarRating';
import RatingBreakdown from '../../components/RatingBreakdown';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function MyFeedback() {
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

  const [selected, setSelected] = useState(null);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await feedbackService.getMyFeedback({
        search: debouncedSearch,
        mealType,
        rating,
        date,
        sort,
        page,
        limit: 9,
      });
      setItems(data.feedback || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your feedback history.'));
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Meal Feedback"
        subtitle="Review every meal rating and comment you have submitted."
        action={
          <Link to="/student/feedback/new" className="btn-primary">
            <Plus size={16} /> Rate a Meal
          </Link>
        }
      />

      {/* Filters */}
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
            title="Filter by meal date"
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
        <SkeletonLoader rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadFeedback} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title="No feedback found"
          description="You haven't submitted any feedback matching these filters yet."
          action={
            <Link to="/student/feedback/new" className="btn-primary">
              Submit Feedback
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((fb) => (
              <FeedbackCard key={fb._id} feedback={fb} onView={setSelected} />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Feedback Details Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.mealId?.name || 'Feedback Details'}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface p-4">
              <div>
                <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
                  {selected.mealType}
                </span>
                <p className="mt-1.5 text-xs text-muted">
                  Meal Date: {formatDate(selected.mealDate)} • Submitted: {formatDateTime(selected.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <StarRating value={selected.overallRating} readOnly size={18} showLabel />
                {selected.isAnonymous && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                    <EyeOff size={12} /> Submitted Anonymously
                  </p>
                )}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Category Breakdown
              </h4>
              <RatingBreakdown feedback={selected} />
            </div>

            {selected.comment && (
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  Your Comment
                </h4>
                <p className="rounded-xl border border-gray-100 bg-surface p-3.5 text-sm text-ink">
                  {selected.comment}
                </p>
              </div>
            )}

            {selected.imageUrl && (
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  Attached Photo
                </h4>
                <img
                  src={resolveImageUrl(selected.imageUrl)}
                  alt="Meal feedback attachment"
                  className="max-h-72 w-full rounded-xl border border-gray-100 object-contain bg-surface"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
