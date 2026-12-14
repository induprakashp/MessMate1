import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EyeOff, Send } from 'lucide-react';
import { mealService } from '../../services/mealService';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../hooks/useToast';
import { COMPLAINT_CATEGORIES, MEAL_TYPES } from '../../utils/constants';
import { getApiErrorMessage, toInputDate, toUtcInputDate } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import FormTextarea from '../../components/FormTextarea';
import ImageUploader from '../../components/ImageUploader';

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { success, error: showError } = useToast();

  const preselectedMealId = searchParams.get('mealId') || '';

  const [form, setForm] = useState({
    title: '',
    category: '',
    mealType: '',
    mealDate: toInputDate(new Date()),
    mealId: preselectedMealId,
    description: '',
    isAnonymous: false,
  });
  const [meals, setMeals] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPreselectedMeal() {
      if (!preselectedMealId) return;
      try {
        const meal = await mealService.getMealById(preselectedMealId);
        if (!active || !meal) return;
        setForm((prev) => ({
          ...prev,
          mealId: meal._id,
          mealType: meal.mealType,
          mealDate: toUtcInputDate(meal.date),
        }));
      } catch {
        // Ignore
      }
    }
    loadPreselectedMeal();
    return () => {
      active = false;
    };
  }, [preselectedMealId]);

  useEffect(() => {
    let active = true;
    async function loadMealsForDate() {
      if (!form.mealDate) return;
      try {
        const params = { date: form.mealDate };
        if (form.mealType) params.mealType = form.mealType;
        const data = await mealService.getMeals(params);
        if (active) setMeals(data.meals || []);
      } catch {
        if (active) setMeals([]);
      }
    }
    loadMealsForDate();
    return () => {
      active = false;
    };
  }, [form.mealDate, form.mealType]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 5) {
      next.title = 'Complaint title must be at least 5 characters';
    }
    if (!form.category) next.category = 'Please choose a complaint category';
    if (!form.mealType) next.mealType = 'Please select a meal type';
    if (!form.mealDate) next.mealDate = 'Please select the meal date';
    if (form.description.trim().length < 15) {
      next.description = 'Please describe the issue in at least 15 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('category', form.category);
    formData.append('mealType', form.mealType);
    formData.append('mealDate', form.mealDate);
    if (form.mealId) formData.append('mealId', form.mealId);
    formData.append('description', form.description.trim());
    formData.append('isAnonymous', String(form.isAnonymous));
    if (imageFile) formData.append('image', imageFile);

    setSubmitting(true);
    try {
      const res = await complaintService.createComplaint(formData);
      success(res.message || 'Complaint submitted successfully.');
      const createdId = res?.data?.complaint?._id;
      navigate(createdId ? `/student/complaints/${createdId}` : '/student/complaints');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Submit Food Complaint"
        subtitle="Report food quality, hygiene, temperature, or quantity issues with optional photo evidence."
      />

      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8" noValidate>
        <FormInput
          label="Complaint Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Breakfast sambar served cold after 8:45 AM"
          error={errors.title}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            label="Complaint Category"
            name="category"
            value={form.category}
            onChange={handleChange}
            options={COMPLAINT_CATEGORIES}
            placeholder="Select issue category"
            error={errors.category}
            required
          />
          <FormSelect
            label="Meal Type"
            name="mealType"
            value={form.mealType}
            onChange={handleChange}
            options={MEAL_TYPES}
            placeholder="Select meal type"
            error={errors.mealType}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            label="Meal Date"
            name="mealDate"
            type="date"
            max={toInputDate(new Date())}
            value={form.mealDate}
            onChange={handleChange}
            error={errors.mealDate}
            required
          />
          <FormSelect
            label="Related Menu Entry (Optional)"
            name="mealId"
            value={form.mealId}
            onChange={handleChange}
            options={meals.map((m) => ({
              value: m._id,
              label: `${m.mealType} — ${m.name}`,
            }))}
            placeholder={meals.length ? 'Select meal (optional)' : 'No menu listed for this date'}
          />
        </div>

        <FormTextarea
          label="Description of the Issue"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe what happened, approximate time, counter/block details, and how it affected the meal..."
          rows={5}
          maxLength={2000}
          error={errors.description}
          helperText="Minimum 15 characters required."
          required
        />

        <ImageUploader
          label="Photograph Evidence (Optional)"
          file={imageFile}
          onFileChange={setImageFile}
        />

        <label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-surface p-3.5 cursor-pointer">
          <input
            type="checkbox"
            name="isAnonymous"
            checked={form.isAnonymous}
            onChange={handleChange}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          <div>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <EyeOff size={15} className="text-primary" /> Submit Anonymously
            </span>
            <p className="mt-0.5 text-xs text-muted">
              Your identity will be hidden in management portals while you can still track status updates in My Complaints.
            </p>
          </div>
        </label>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={submitting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send size={16} />
            {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
