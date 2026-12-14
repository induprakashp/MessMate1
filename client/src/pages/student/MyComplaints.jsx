import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useDebounce } from '../../hooks/useDebounce';
import { COMPLAINT_STATUSES } from '../../utils/constants';
import { getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import ComplaintCard from '../../components/ComplaintCard';
import Pagination from '../../components/Pagination';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function MyComplaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('All');
  const [date, setDate] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await complaintService.getMyComplaints({
        search: debouncedSearch,
        status,
        date,
        sort,
        page,
        limit: 9,
      });
      setComplaints(data.complaints || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your complaints.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, date, sort, page]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, date, sort]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Complaints"
        subtitle="Track the status of your reported food issues and view management responses."
        action={
          <Link to="/student/complaint/new" className="btn-primary">
            <Plus size={16} /> Submit Complaint
          </Link>
        }
      />

      {/* Search & Filters */}
      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search reference ID or title..."
        />
        <FilterDropdown
          value={status}
          onChange={setStatus}
          options={['All', ...COMPLAINT_STATUSES].map((s) => ({
            value: s,
            label: s === 'All' ? 'All Statuses' : s,
          }))}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input-field"
          title="Filter by submission date"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input-field bg-white"
          aria-label="Sort order"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadComplaints} />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No complaints found"
          description="You haven't submitted any complaints matching these filters."
          action={
            <Link to="/student/complaint/new" className="btn-primary">
              Report a Food Issue
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {complaints.map((cmp) => (
              <ComplaintCard
                key={cmp._id}
                complaint={cmp}
                onView={(c) => navigate(`/student/complaints/${c._id}`)}
              />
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
    </div>
  );
}
