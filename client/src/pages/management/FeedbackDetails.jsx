import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { feedbackService } from '../../services/feedbackService';
import { formatDate, formatDateTime, getApiErrorMessage, resolveImageUrl } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import StarRating from '../../components/StarRating';
import RatingBreakdown from '../../components/RatingBreakdown';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';

export default function FeedbackDetails() {
  const { id } = useParams();
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await feedbackService.getFeedbackById(id);
      setFeedback(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load feedback details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  if (loading) return <SkeletonLoader rows={3} />;
  if (error) return <ErrorState message={error} onRetry={loadFeedback} />;
  if (!feedback) return null;

  const imageSrc = resolveImageUrl(feedback.imageUrl);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/management/feedback"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft size={16} /> Back to Student Feedback
      </Link>

      <PageHeader
        title={feedback.mealId?.name || 'Meal Feedback Details'}
        subtitle={`${feedback.mealType} • Meal Date: ${formatDate(feedback.mealDate)} • Submitted: ${formatDateTime(feedback.createdAt)}`}
        action={
          feedback.isAnonymous ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-muted">
              <EyeOff size={14} /> Anonymous Submission
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary-dark">
              <Eye size={14} /> {feedback.submittedBy?.name || 'Identified Student'}
            </span>
          )
        }
      />

      <div className="card space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Overall Meal Rating
            </p>
            <div className="mt-1">
              <StarRating value={feedback.overallRating} readOnly size={24} showLabel />
            </div>
          </div>
          {!feedback.isAnonymous && feedback.submittedBy && (
            <div className="text-right text-xs text-muted">
              <p className="font-semibold text-ink">{feedback.submittedBy.name}</p>
              {feedback.submittedBy.hostel && <p>{feedback.submittedBy.hostel}</p>}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Category-Wise Rating Summary
          </h3>
          <RatingBreakdown feedback={feedback} />
        </div>

        <div>
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            Written Feedback
          </h3>
          <p className="rounded-xl border border-gray-100 bg-surface p-4 text-sm text-ink">
            {feedback.comment || 'No written comment provided.'}
          </p>
        </div>

        {imageSrc && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              Uploaded Photograph
            </h3>
            <img
              src={imageSrc}
              alt="Student meal feedback attachment"
              className="max-h-80 w-full rounded-xl border border-gray-100 object-contain bg-surface"
            />
          </div>
        )}
      </div>
    </div>
  );
}
