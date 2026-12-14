import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Utensils } from 'lucide-react';
import { mealService } from '../../services/mealService';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { MEAL_TYPES } from '../../utils/constants';
import { getApiErrorMessage, toInputDate, toUtcInputDate } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import MealCard from '../../components/MealCard';
import Modal from '../../components/Modal';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import FormTextarea from '../../components/FormTextarea';
import ImageUploader from '../../components/ImageUploader';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

const EMPTY_FORM = {
  name: '',
  mealType: 'Breakfast',
  date: toInputDate(new Date()),
  servingTime: '',
  foodItemsText: '',
  description: '',
  isAvailable: true,
};

export default function MealManagement() {
  const { success, error: showError } = useToast();

  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [mealTypeFilter, setMealTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMeals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mealService.getMeals({
        search: debouncedSearch,
        mealType: mealTypeFilter,
        date: dateFilter,
        limit: 50,
      });
      setMeals(data.meals || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load meals.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, mealTypeFilter, dateFilter]);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  const openCreateModal = () => {
    setEditingMeal(null);
    setForm({ ...EMPTY_FORM, date: dateFilter || toInputDate(new Date()) });
    setImageFile(null);
    setExistingImageUrl('');
    setRemoveExistingImage(false);
    setModalOpen(true);
  };

  const openEditModal = (meal) => {
    setEditingMeal(meal);
    setForm({
      name: meal.name || '',
      mealType: meal.mealType || 'Breakfast',
      date: toUtcInputDate(meal.date),
      servingTime: meal.servingTime || '',
      foodItemsText: (meal.foodItems || []).join(', '),
      description: meal.description || '',
      isAvailable: meal.isAvailable !== false,
    });
    setImageFile(null);
    setExistingImageUrl(meal.imageUrl || '');
    setRemoveExistingImage(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const items = form.foodItemsText
      .split(/[\n,]/)
      .map((i) => i.trim())
      .filter(Boolean);

    if (!form.name.trim() || !form.servingTime.trim() || !form.date || !items.length) {
      showError('Please fill in meal name, date, serving time, and at least one food item.');
      return;
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('mealType', form.mealType);
    fd.append('date', form.date);
    fd.append('servingTime', form.servingTime.trim());
    fd.append('foodItems', JSON.stringify(items));
    fd.append('description', form.description.trim());
    fd.append('isAvailable', String(form.isAvailable));
    if (imageFile) {
      fd.append('image', imageFile);
    } else if (removeExistingImage) {
      fd.append('removeImage', 'true');
    }

    setSaving(true);
    try {
      if (editingMeal) {
        await mealService.updateMeal(editingMeal._id, fd);
        success('Meal updated successfully.');
      } else {
        await mealService.createMeal(fd);
        success('New meal added to menu.');
      }
      setModalOpen(false);
      loadMeals();
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to save meal.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await mealService.deleteMeal(deleteTarget._id);
      success('Meal deleted.');
      setDeleteTarget(null);
      loadMeals();
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to delete meal.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meal Management"
        subtitle="Publish, update, or remove daily hostel breakfast, lunch, snacks, and dinner menus."
        action={
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus size={16} /> Add New Meal
          </button>
        }
      />

      <div className="card grid gap-3 sm:grid-cols-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search meal name or dish..." />
        <FilterDropdown
          value={mealTypeFilter}
          onChange={setMealTypeFilter}
          options={['All', ...MEAL_TYPES].map((t) => ({
            value: t,
            label: t === 'All' ? 'All Meal Types' : t,
          }))}
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="btn-secondary px-3 text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <SkeletonLoader rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMeals} />
      ) : meals.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No meals found"
          description="Add a daily meal menu so students can view dishes and submit meal ratings."
          action={
            <button type="button" onClick={openCreateModal} className="btn-primary">
              <Plus size={16} /> Add Meal
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {meals.map((meal) => (
            <MealCard
              key={meal._id}
              meal={meal}
              actions={
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      meal.isAvailable
                        ? 'bg-primary-light text-primary-dark'
                        : 'bg-gray-100 text-muted'
                    }`}
                  >
                    {meal.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(meal)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(meal)}
                      className="btn-danger px-3 py-1.5 text-xs"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}

      {/* Add / Edit Meal Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMeal ? 'Edit Meal Menu' : 'Add New Meal Menu'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Meal Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g. South Indian Classic Breakfast"
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              label="Meal Type"
              name="mealType"
              value={form.mealType}
              onChange={(e) => setForm((p) => ({ ...p, mealType: e.target.value }))}
              options={MEAL_TYPES}
              placeholder=""
              required
            />
            <FormInput
              label="Date"
              name="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              required
            />
          </div>

          <FormInput
            label="Serving Time"
            name="servingTime"
            value={form.servingTime}
            onChange={(e) => setForm((p) => ({ ...p, servingTime: e.target.value }))}
            placeholder="e.g. 07:30 AM - 09:30 AM"
            required
          />

          <FormTextarea
            label="Food Items (comma or line separated)"
            name="foodItemsText"
            value={form.foodItemsText}
            onChange={(e) => setForm((p) => ({ ...p, foodItemsText: e.target.value }))}
            placeholder="Masala Dosa, Sambar, Coconut Chutney, Coffee"
            rows={2}
            required
          />

          <FormTextarea
            label="Description (Optional)"
            name="description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={2}
            maxLength={500}
          />

          <ImageUploader
            label="Meal Photo (Optional)"
            file={imageFile}
            existingImageUrl={removeExistingImage ? '' : existingImageUrl}
            onFileChange={(f) => {
              setImageFile(f);
              setRemoveExistingImage(false);
            }}
            onRemoveExisting={() => {
              setExistingImageUrl('');
              setRemoveExistingImage(true);
            }}
          />

          <label className="flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            Meal is currently available to students
          </label>

          <div className="flex justify-end gap-2.5 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingMeal ? 'Save Changes' : 'Create Meal'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        variant="danger"
        title="Delete Meal Entry"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.mealType})?`}
        confirmLabel="Delete Meal"
      />
    </div>
  );
}
