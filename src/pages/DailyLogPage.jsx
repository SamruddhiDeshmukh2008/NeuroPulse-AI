import { useState } from 'react';
import { Calendar, Moon, Footprints, Smartphone, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { validateLogField } from '../utils/validators';
import { getTodayISO, getApiErrorMessage } from '../utils/formatters';

export default function DailyLogPage() {
  const [form, setForm] = useState({
    date: getTodayISO(),
    sleep_hours: '',
    steps: '',
    screen_time_hours: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Date is required.';
    errs.sleep_hours = validateLogField(form.sleep_hours, 0, 24, 'Sleep hours');
    errs.steps = validateLogField(form.steps, 0, 50000, 'Steps');
    errs.screen_time_hours = validateLogField(form.screen_time_hours, 0, 24, 'Screen time');
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.createLog({
        date: form.date,
        sleep_hours: Number(form.sleep_hours),
        steps: Number(form.steps),
        screen_time_hours: Number(form.screen_time_hours),
      });
      toast.success('Daily log saved successfully!');
      // Reset form for next entry
      setForm({
        date: getTodayISO(),
        sleep_hours: '',
        steps: '',
        screen_time_hours: '',
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: 'sleep_hours',
      label: 'Sleep Hours',
      icon: Moon,
      type: 'number',
      placeholder: 'e.g. 7.5',
      min: 0,
      max: 24,
      step: 0.5,
      hint: '0 – 24 hours',
    },
    {
      name: 'steps',
      label: 'Steps',
      icon: Footprints,
      type: 'number',
      placeholder: 'e.g. 8000',
      min: 0,
      max: 50000,
      step: 100,
      hint: '0 – 50,000 steps',
    },
    {
      name: 'screen_time_hours',
      label: 'Screen Time (hours)',
      icon: Smartphone,
      type: 'number',
      placeholder: 'e.g. 5',
      min: 0,
      max: 24,
      step: 0.5,
      hint: '0 – 24 hours',
    },
  ];

  return (
    <div className="page-container animate-fade-in">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Calendar size={20} className="text-white" />
            </div>
            <h1 className="section-title mb-0">Daily Wellness Log</h1>
          </div>
          <p className="section-subtitle ml-[52px]">
            Track your sleep, activity, and screen time
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Date picker */}
            <Input
              label="Date"
              id="log-date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              error={errors.date}
              max={getTodayISO()}
            />

            {/* Metric fields */}
            {fields.map((field) => (
              <div key={field.name}>
                <div className="flex items-center gap-2 mb-1.5">
                  <field.icon size={16} className="text-[var(--color-text-secondary)]" />
                  <label htmlFor={`log-${field.name}`} className="text-sm font-medium text-[var(--color-text)]">
                    {field.label}
                  </label>
                </div>
                <input
                  id={`log-${field.name}`}
                  name={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  className={`input-base ${errors[field.name] ? 'border-red-400 focus:ring-red-500/50 focus:border-red-500' : ''}`}
                  aria-invalid={!!errors[field.name]}
                  aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                />
                <div className="flex items-center justify-between mt-1">
                  {errors[field.name] ? (
                    <p id={`${field.name}-error`} className="text-sm text-red-500" role="alert">
                      {errors[field.name]}
                    </p>
                  ) : (
                    <span className="text-xs text-[var(--color-text-secondary)]">{field.hint}</span>
                  )}
                </div>
              </div>
            ))}

            <Button
              type="submit"
              className="w-full flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Log
                </>
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
