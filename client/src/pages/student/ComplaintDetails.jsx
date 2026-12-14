import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, EyeOff, MessageSquare, Tag, UtensilsCrossed } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { formatDate, formatDateTime, getApiErrorMessage, resolveImageUrl } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import ComplaintStatusBadge from '../../components/ComplaintStatusBadge';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';

export default function ComplaintDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadComplaint = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await complaintService.getComplaintById(id);
      setComplaint(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load complaint details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadComplaint();
  }, [loadComplaint]);

  if (loading) return <SkeletonLoader rows={3} />;
  if (error) return <ErrorState message={error} onRetry={loadComplaint} />;
  if (!complaint) return null;

  const imageSrc = resolveImageUrl(complaint.imageUrl);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/student/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={16} /> Back to My Complaints
        </Link>
      </div>

      <PageHeader
        title={complaint.title}
        subtitle={`Reference: ${complaint.complaintNumber} • Last updated ${formatDateTime(complaint.updatedAt)}`}
        action={<ComplaintStatusBadge status={complaint.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2 space-y-5">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
              <Tag size={13} className="text-primary" /> {complaint.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
              <UtensilsCrossed size={13} className="text-primary" /> {complaint.mealType}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
              <Calendar size={13} className="text-primary" /> Meal Date: {formatDate(complaint.mealDate)}
            </span>
            {complaint.isAnonymous && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 font-semibold text-muted">
                <EyeOff size={13} /> Submitted Anonymously
              </span>
            )}
          </div>

          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              Issue Description
            </h3>
            <p className="whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink">
              {complaint.description}
            </p>
          </div>

          {imageSrc && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                Uploaded Photograph
              </h3>
              <img
                src={imageSrc}
                alt="Complaint evidence"
                className="max-h-80 w-full rounded-xl border border-gray-100 object-contain bg-surface"
              />
            </div>
          )}

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-base font-bold text-ink">Progress Timeline</h3>
            <ComplaintTimeline
              status={complaint.status}
              statusHistory={complaint.statusHistory || []}
            />
          </div>
        </div>

        {/* Management Responses */}
        <div className="card h-fit space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-primary" />
            <h3 className="text-base font-bold text-ink">Management Responses</h3>
          </div>

          {(!complaint.responses || complaint.responses.length === 0) ? (
            <div className="rounded-xl bg-surface p-4 text-center">
              <p className="text-sm font-medium text-ink">No response yet</p>
              <p className="mt-1 text-xs text-muted">
                Hostel management will reply here after reviewing your complaint.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {complaint.responses.map((resp, idx) => (
                <div
                  key={resp._id || idx}
                  className="rounded-xl border border-primary/20 bg-primary-light/30 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-primary-dark">{resp.responderName}</span>
                    <span className="text-muted">{formatDateTime(resp.createdAt)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink">{resp.message}</p>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-gray-100 pt-3 text-xs text-muted space-y-1">
            <p>Submitted: {formatDateTime(complaint.createdAt)}</p>
            <p>Last Updated: {formatDateTime(complaint.updatedAt)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
