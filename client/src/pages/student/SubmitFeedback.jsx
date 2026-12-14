import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, EyeOff, Send } from 'lucide-react';
import { mealService } from '../../services/mealService';
import { feedbackService } from '../../services/feedbackService';
import { useToast } from '../../hooks/useToast';
import { FEEDBACK_CATEGORIES, MEAL_TYPES } from '../../utils/constants';
import { getApiErrorMessage, toInputDate, toUtcInputDate } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import StarRating from '../../components/StarRating';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import FormTextarea from '../../components/FormTextarea';
import ImageUploader from '../../components/ImageUploader';
import LoadingSpinner from '../../components/LoadingSpinner';

const INITIAL_RATINGS = {
  overallRating: 0,
  tasteRating: 0,
  temperatureRating: 0,
  freshnessRating: 0,
  hygieneRating: 0,
  quantityRating: 0,
  satisfactionRating: 0,
};

export default function SubmitFeedback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { success, error: showError } = useToast();

  const preselectedMealId = searchParams.get('mealId') || '';

  const [mealDate, setMealDate] = useState(toInputDate(new Date()));
  const [mealType, setMealType] = useState('');
  const [mealId, setMealId] = useState(preselectedMealId);
  const [meals, setMeals] = useState([]);
  const [loadingMeals, setLoadingMeals] = useState(true);

  const [ratings, setRatings] = useState(INITIAL_RATINGS);
  const [comment, setComment] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Load preselected meal details if mealId was passed from Today's Menu
  useEffect(() => {
    let active = true;
    async function initPreselected() {
      if (!preselectedMealId) return;
      try {
        const meal = await mealService.getMealById(preselectedMealId);
        if (!active || !meal) return;
        setMealDate(toUtcInputDate(meal.date));
        setMealType(meal.mealType);
        setMealId(meal._id);
      } catch {
        // Ignore invalid query id
      }
    }
    initPreselected();
    return () => {
      active = false;
    };
  }, [preselectedMealId]);

  // Fetch meals matching selected date & mealType
  useEffect(() => {
    let active = true;
    async function fetchMeals() {
      setLoadingMeals(true);
      try {
        const params = {};
        if (mealDate) params.date = mealDate;
        if (mealType) params.mealType = mealType;
        const data = await mealService.getMeals(params);
        if (!active) return;
        const list = data.meals || [];
        setMeals(list);

        if (preselectedMealId && list.some((m) => m._id === preselectedMealId)) {
          setMealId(preselectedMealId);
        } else if (list.length === 1) {
          setMealId(list[0]._id);
        } else if (!list.some((m) => m._id === mealId)) {
          setMealId('');
        }
      } catch {
        if (active) setMeals([]);
      } finally {
        if (active) setLoadingMeals(false);
      }
    }
    fetchMeals();
    return () => {
      active = false;
    };
  }, [mealDate, mealType, preselectedMealId]);

  const selectedMeal = meals.find((m) => m._id === mealId);
  const alreadyRated = Boolean(selectedMeal?.hasSubmittedFeedback);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!mealId) {
      setFormError('Please select a meal to rate.');
      return;
    }

    if (alreadyRated) {
      setFormError('You have already submitted feedback for this meal.');
      return;
    }

    const missingRating =
      !ratings.overallRating ||
      FEEDBACK_CATEGORIES.some((cat) => !ratings[cat.key]);

    if (missingRating) {
      setFormError('Please provide an overall rating and rate all 6 quality categories.');
      return;
    }

    const formData = new FormData();
    formData.append('mealId', mealId);
    Object.entries(ratings).forEach(([key, val]) => {
      formData.append(key, String(val));
    });
    formData.append('comment', comment.trim());
    formData.append('isAnonymous', String(isAnonymous));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      await feedbackService.submitFeedback(formData);
      success('Thank you! Your meal feedback has been saved.');
      navigate('/student/feedback');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not submit feedback.');
      setFormError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Rate a Meal"
        subtitle="Share honest, structured ratings to help hostel management improve food quality."
      />

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        {formError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger">
            {formError}
          </div>
        )}

        {/* Step 1: Select Meal */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-ink">1. Select Meal</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormInput
              label="Meal Date"
              name="mealDate"
              type="date"
              value={mealDate}
              max={toInputDate(new Date())}
              onChange={(e) => setMealDate(e.target.value)}
              required
            />
            <FormSelect
              label="Meal Type"
              name="mealType"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              options={['All', ...MEAL_TYPES].map((t) => ({
                value: t === 'All' ? '' : t,
                label: t === 'All' ? 'All Meal Types' : t,
              }))}
              placeholder=""
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Meal Entry <span className="text-danger">*</span>
              </label>
              {loadingMeals ? (
                <div className="input-field flex items-center text-muted">Loading meals...</div>
              ) : (
                <select
                  value={mealId}
                  onChange={(e) => setMealId(e.target.value)}
                  className="input-field bg-white"
                  required
                >
                  <option value="">
                    {meals.length ? 'Choose a meal...' : 'No meals found for selected date'}
                  </option>
                  {meals.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.mealType} — {m.name} {m.hasSubmittedFeedback ? '(Already Rated)' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {selectedMeal && (
            <div
              className={`rounded-xl border p-3.5 text-sm ${
                alreadyRated
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-primary/20 bg-primary-light/40 text-ink'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{selectedMeal.name}</span> ({selectedMeal.servingTime})
                  <p className="mt-0.5 text-xs text-muted">
                    Items: {(selectedMeal.foodItems || []).join(', ')}
                  </p>
                </div>
                {alreadyRated && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-800">
                    <CheckCircle2 size={14} /> Already rated ({selectedMeal.myRating}/5)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Overall Rating */}
        <div className="space-y-3 border-t border-gray-100 pt-5">
          <h2 className="text-base font-bold text-ink">
            2. Overall Meal Rating <span className="text-danger">*</span>
          </h2>
          <div className="rounded-2xl border border-gray-100 bg-surface p-4">
            <StarRating
              value={ratings.overallRating}
              onChange={(val) => setRatings((prev) => ({ ...prev, overallRating: val }))}
              size={30}
              showLabel
            />
            <p className="mt-2 text-xs text-muted">
              1 = Very Poor • 2 = Poor • 3 = Average • 4 = Good • 5 = Excellent
            </p>
          </div>
        </div>

        {/* Step 3: Category Ratings */}
        <div className="space-y-3 border-t border-gray-100 pt-5">
          <h2 className="text-base font-bold text-ink">
            3. Category Ratings <span className="text-danger">*</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {FEEDBACK_CATEGORIES.map(({ key, label }) => (
              <div
                key={key}
                className="flex flex-col justify-between gap-2 rounded-xl border border-gray-100 bg-surface p-3.5"
              >
                <span className="text-sm font-semibold text-ink">{label}</span>
                <StarRating
                  value={ratings[key]}
                  onChange={(val) => setRatings((prev) => ({ ...prev, [key]: val }))}
                  size={20}
                  showLabel
                />
              </div>
            ))}
          </div>
        </div>

        {/* Step 4: Comments, Photo & Anonymity */}
        <div className="space-y-4 border-t border-gray-100 pt-5">
          <h2 className="text-base font-bold text-ink">4. Written Feedback & Attachment</h2>

          <FormTextarea
            label="Written Feedback (Optional)"
            name="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share specific details about taste, portion size, cleanliness, or suggestions..."
            maxLength={1000}
            rows={4}
          />

          <ImageUploader
            label="Meal Photograph (Optional)"
            file={imageFile}
            onFileChange={setImageFile}
          />

          <label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-surface p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <EyeOff size={15} className="text-primary" /> Submit Anonymously
              </span>
              <p className="mt-0.5 text-xs text-muted">
                Your name and Student ID will remain hidden from hostel management views and CSV exports.
              </p>
            </div>
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={submitting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || alreadyRated || !mealId}
            className="btn-primary"
          >
            {submitting ? <LoadingSpinner label="Submitting..." /> : <><Send size={16} /> Submit Feedback</>}
          </button>
        </div>
      </form>
    </div>
  );
}
