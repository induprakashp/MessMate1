import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useDebounce } from '../../hooks/useDebounce';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, MEAL_TYPES } from '../../utils/constants';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import ComplaintStatusBadge from '../../components/ComplaintStatusBadge';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function ComplaintManagement() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [mealType, setMealType] = useState('All');
  const [date, setDate] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await complaintService.getManagementComplaints({
        search: debouncedSearch,
        status,
        category,
        mealType,
        date,
        sort,
        page,
        limit: 12,
      });
      setComplaints(data.complaints || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, category, mealType, date, sort, page]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, category, mealType, date, sort]);

  const columns = [
    {
      key: 'complaintNumber',
      header: 'Reference #',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-primary">{row.complaintNumber}</span>
      ),
    },
    {
      key: 'title',
      header: 'Complaint',
      render: (row) => (
        <div className="max-w-xs">
          <p className="truncate font-semibold text-ink">{row.title}</p>
          <p className="text-xs text-muted">{row.submittedBy?.name || 'Anonymous Student'}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category' },
    { key: 'mealType', header: 'Meal' },
    {
      key: 'mealDate',
      header: 'Meal Date',
      render: (row) => formatDate(row.mealDate),
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <ComplaintStatusBadge status={row.status} />,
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
            navigate(`/management/complaints/${row._id}`);
          }}
          className="text-xs font-semibold text-primary hover:underline"
        >
          Manage
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Complaint Management"
        subtitle="Review, investigate, update statuses, and reply to student food-quality complaints."
      />

      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Ref # or title..."
          className="lg:col-span-2"
        />
        <FilterDropdown
          value={status}
          onChange={setStatus}
          options={['All', ...COMPLAINT_STATUSES].map((s) => ({
            value: s,
            label: s === 'All' ? 'All Statuses' : s,
          }))}
        />
        <FilterDropdown
          value={category}
          onChange={setCategory}
          options={['All', ...COMPLAINT_CATEGORIES].map((c) => ({
            value: c,
            label: c === 'All' ? 'All Categories' : c,
          }))}
        />
        <FilterDropdown
          value={mealType}
          onChange={setMealType}
          options={['All', ...MEAL_TYPES].map((m) => ({
            value: m,
            label: m === 'All' ? 'All Meals' : m,
          }))}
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
        <ErrorState message={error} onRetry={loadComplaints} />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No complaints found"
          description="No student complaints match your current search or filter criteria."
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={complaints}
            onRowClick={(row) => navigate(`/management/complaints/${row._id}`)}
            rowClassName={(row) =>
              row.status === 'Pending' ? 'bg-amber-50/40' : ''
            }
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
