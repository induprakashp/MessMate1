import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Eye,
  EyeOff,
  MessageSquare,
  Send,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatDateTime, getApiErrorMessage, resolveImageUrl } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import ComplaintStatusBadge from '../../components/ComplaintStatusBadge';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import FormTextarea from '../../components/FormTextarea';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';

const ACTION_STATUSES = ['Under Review', 'In Progress', 'Resolved', 'Rejected'];

export default function ManagementComplaintDetails() {
  const { id } = useParams();
  const { success, error: showError } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusNote, setStatusNote] = useState('');
  const [pendingStatus, setPendingStatus] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [responseMessage, setResponseMessage] = useState('');
  const [sendingResponse, setSendingResponse] = useState(false);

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

  const handleConfirmStatusUpdate = async () => {
    if (!pendingStatus) return;
    setUpdatingStatus(true);
    try {
      const res = await complaintService.updateComplaintStatus(id, {
        status: pendingStatus,
        note: statusNote.trim(),
      });
      setComplaint(res.data.complaint);
      setStatusNote('');
      setPendingStatus(null);
      success(`Complaint marked as ${pendingStatus}. Student notified.`);
    } catch (err) {
      showError(getApiErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (responseMessage.trim().length < 3) {
      showError('Please enter a response message (at least 3 characters).');
      return;
    }
    setSendingResponse(true);
    try {
      const res = await complaintService.addResponse(id, responseMessage.trim());
      setComplaint(res.data.complaint);
      setResponseMessage('');
      success('Response saved and sent to student.');
    } catch (err) {
      showError(getApiErrorMessage(err));
    } finally {
      setSendingResponse(false);
    }
  };

  if (loading) return <SkeletonLoader rows={4} />;
  if (error) return <ErrorState message={error} onRetry={loadComplaint} />;
  if (!complaint) return null;

  const imageSrc = resolveImageUrl(complaint.imageUrl);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/management/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft size={16} /> Back to Complaint Management
      </Link>

      <PageHeader
        title={complaint.title}
        subtitle={`Ref: ${complaint.complaintNumber} • Submitted ${formatDateTime(complaint.createdAt)}`}
        action={<ComplaintStatusBadge status={complaint.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 columns: Complaint Info & History */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
                  <Tag size={13} className="text-primary" /> {complaint.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
                  <UtensilsCrossed size={13} className="text-primary" /> {complaint.mealType}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 font-semibold text-ink">
                  <Calendar size={13} className="text-primary" /> Meal: {formatDate(complaint.mealDate)}
                </span>
              </div>

              {complaint.isAnonymous ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-muted">
                  <EyeOff size={13} /> Anonymous Student
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary-dark">
                  <Eye size={13} /> {complaint.submittedBy?.name}
                  {complaint.submittedBy?.hostel ? ` (${complaint.submittedBy.hostel})` : ''}
                </span>
              )}
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                Student Complaint Description
              </h3>
              <p className="whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink">
                {complaint.description}
              </p>
            </div>

            {imageSrc && (
              <div>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  Evidence Photograph
                </h3>
                <img
                  src={imageSrc}
                  alt="Complaint evidence"
                  className="max-h-80 w-full rounded-xl border border-gray-100 object-contain bg-surface"
                />
              </div>
            )}

            <div className="border-t border-gray-100 pt-5">
              <h3 className="mb-3 text-base font-bold text-ink">Complaint Progress & History</h3>
              <ComplaintTimeline
                status={complaint.status}
                statusHistory={complaint.statusHistory || []}
              />
            </div>
          </div>

          {/* Management Response History */}
          <div className="card space-y-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <MessageSquare size={18} className="text-primary" /> Management Responses
            </h3>

            {(!complaint.responses || complaint.responses.length === 0) ? (
              <p className="rounded-xl bg-surface p-4 text-sm text-muted">
                No responses sent yet. Use the response box to update the student.
              </p>
            ) : (
              <div className="space-y-3">
                {complaint.responses.map((resp, idx) => (
                  <div
                    key={resp._id || idx}
                    className="rounded-xl border border-primary/20 bg-primary-light/30 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-primary-dark">{resp.responderName}</span>
                      <span className="text-muted">{formatDateTime(resp.createdAt)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-ink">{resp.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Management Actions */}
        <div className="space-y-6">
          <div className="card space-y-4">
            <h3 className="text-base font-bold text-ink">Update Status</h3>
            <FormTextarea
              label="Optional Status Note"
              name="statusNote"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Explain action taken or next step..."
              rows={3}
              maxLength={500}
            />
            <div className="grid gap-2">
              {ACTION_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={complaint.status === st || updatingStatus}
                  onClick={() => setPendingStatus(st)}
                  className={
                    st === 'Rejected'
                      ? 'btn-danger w-full justify-center'
                      : st === 'Resolved'
                      ? 'btn-primary w-full justify-center'
                      : 'btn-secondary w-full justify-center'
                  }
                >
                  Mark as {st}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendResponse} className="card space-y-4">
            <h3 className="text-base font-bold text-ink">Send Response to Student</h3>
            <FormTextarea
              label="Response Message"
              name="responseMessage"
              value={responseMessage}
              onChange={(e) => setResponseMessage(e.target.value)}
              placeholder="Write a clear, helpful response for the student..."
              rows={4}
              maxLength={1500}
              required
            />
            <button type="submit" disabled={sendingResponse} className="btn-primary w-full">
              <Send size={15} />
              {sendingResponse ? 'Sending Response...' : 'Send Response'}
            </button>
          </form>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={Boolean(pendingStatus)}
        onClose={() => setPendingStatus(null)}
        onConfirm={handleConfirmStatusUpdate}
        loading={updatingStatus}
        variant={pendingStatus === 'Rejected' ? 'danger' : 'primary'}
        title="Confirm Status Update"
        message={`Update complaint ${complaint.complaintNumber} from "${complaint.status}" to "${pendingStatus}"? The student will receive a notification.`}
        confirmLabel={`Confirm ${pendingStatus}`}
      />
    </div>
  );
}
