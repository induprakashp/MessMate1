import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, RefreshCw } from 'lucide-react';
import { mealService } from '../../services/mealService';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';
import PageHeader from '../../components/PageHeader';
import MealCard from '../../components/MealCard';
import SkeletonLoader from '../../components/SkeletonLoader';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';

export default function TodaysMenu() {
  const navigate = useNavigate();
  const [meals, setMeals] = useState([]);
  const [menuDate, setMenuDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mealService.getTodaysMeals();
      setMeals(data.meals || []);
      setMenuDate(data.date || '');
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to fetch today's menu."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Today's Hostel Menu"
        subtitle={
          menuDate
            ? `Serving schedule for ${formatDate(menuDate)} — Breakfast, Lunch, Evening Snacks, and Dinner`
            : 'Daily hostel dining hall schedule'
        }
        action={
          <button type="button" onClick={loadMenu} className="btn-secondary">
            <RefreshCw size={15} /> Refresh Menu
          </button>
        }
      />

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMenu} />
      ) : meals.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No menu posted for today"
          description="Hostel management has not published today's meal schedule yet. Please check again later."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {meals.map((meal) => (
            <MealCard
              key={meal._id}
              meal={meal}
              onRate={(m) => navigate(`/student/feedback/new?mealId=${m._id}`)}
              onReport={(m) => navigate(`/student/complaint/new?mealId=${m._id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
