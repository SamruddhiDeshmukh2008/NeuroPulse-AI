import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { validateName, validateEmail, validatePassword, getPasswordStrength } from '../utils/validators';
import { getApiErrorMessage } from '../utils/formatters';

const userCategories = [
  'Student',
  'Working Professional',
  'Entrepreneur',
  'Homemaker',
  'Currently Not Working',
  'Retired',
  'Other'
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', category: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(form.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error on type
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    errs.name = validateName(form.name);
    errs.email = validateEmail(form.email);
    errs.password = validatePassword(form.password);
    errs.category = form.category ? '' : 'Please select your category.';
    if (form.password && form.confirmPassword && form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    } else if (!form.confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    }
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, category: form.category });
      toast.success('Account created! Welcome to NeuroPulse.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12 animate-fade-in">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/20">
            <UserPlus size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Create your account</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Start screening your mental wellness today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="Full Name"
            id="register-name"
            name="name"
            placeholder="Samruddhi Deshmukh"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            autoComplete="name"
          />

          <Input
            label="Email Address"
            id="register-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
          />

          <div className="space-y-1.5">
            <label htmlFor="register-category" className="block text-sm font-medium text-[var(--color-text)]">
              Your category
            </label>
            <select
              id="register-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={`input-base ${errors.category ? 'border-red-400 focus:ring-red-500/50 focus:border-red-500' : ''}`}
              aria-invalid={!!errors.category}
              aria-describedby={errors.category ? 'register-category-error' : undefined}
            >
              <option value="">Select the option that fits you best</option>
              {userCategories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {errors.category && <p id="register-category-error" className="text-sm text-red-500" role="alert">{errors.category}</p>}
          </div>

          <div className="space-y-2">
            <Input
              label="Password"
              id="register-password"
              name="password"
              type="password"
              placeholder="Min 8 characters"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />
            {form.password && (
              <div className="space-y-1.5">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        i <= strength.score ? strength.color : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-xs font-medium ${strength.color.replace('bg-', 'text-')}`}>
                  {strength.label}
                </p>
              </div>
            )}
          </div>

          <Input
            label="Confirm Password"
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Creating account…
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Create Account
              </>
            )}
          </Button>
        </form>

        <p className="text-sm text-center text-[var(--color-text-secondary)] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-500 hover:text-brand-600 transition-colors">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
