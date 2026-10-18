import { Link } from 'react-router-dom';
import {
  Brain,
  FileText,
  BarChart3,
  Shield,
  ArrowRight,
  Sparkles,
  Activity,
  Lock,
} from 'lucide-react';
import { Card } from '../components/Card';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

const steps = [
  {
    icon: FileText,
    title: 'Write a Journal Entry',
    description:
      'Express your thoughts and feelings freely. The more you write, the better the analysis.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description:
      'Our ML model screens your text for early signs of depression and anxiety indicators.',
  },
  {
    icon: BarChart3,
    title: 'Get Your Results',
    description:
      'Receive a risk level (Low, Medium, High) with a confidence score, plus helpful resources.',
  },
];

const features = [
  {
    icon: FileText,
    title: 'Text Screening',
    description: 'Write journal entries and get AI-powered mental health indicator screening.',
  },
  {
    icon: Activity,
    title: 'Wellness Tracking',
    description: 'Log sleep, steps, and screen time daily. View 14-day trends.',
  },
  {
    icon: Sparkles,
    title: 'Smart Alerts',
    description: 'Receive automated alerts when your wellness patterns show concerning trends.',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'Full control over your data. Export or delete anytime. Your text, your choice.',
  },
];

export default function LandingPage() {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-sm font-medium mb-6">
              <Sparkles size={14} />
              AI-Powered Mental Health Screening
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              Your Mental Wellness,{' '}
              <span className="gradient-text">One Check-In Away</span>
            </h1>

            <p className="text-lg sm:text-xl text-[var(--color-text-secondary)] mb-10 max-w-2xl mx-auto leading-relaxed">
              NeuroPulse Lite helps you screen written text for early signs of depression and
              anxiety. Track your daily wellness habits and gain insights — all in a safe,
              private space.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center">
                Get Started Free
                <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-8 py-3.5 w-full sm:w-auto text-center">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} hover className="text-center">
              <div className="w-12 h-12 rounded-xl gradient-bg-subtle flex items-center justify-center mx-auto mb-4">
                <feature.icon size={24} className="text-brand-500" />
              </div>
              <h3 className="font-bold text-[var(--color-text)] mb-2">{feature.title}</h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="gradient-bg-subtle py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-text)] mb-3">
              How It Works
            </h2>
            <p className="text-[var(--color-text-secondary)] max-w-lg mx-auto">
              Three simple steps to start monitoring your mental wellness.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <div key={step.title} className="relative text-center">
                {/* Step number */}
                <div className="w-10 h-10 rounded-full gradient-bg text-white font-bold text-sm flex items-center justify-center mx-auto mb-5 shadow-lg shadow-brand-500/20">
                  {i + 1}
                </div>
                {/* Connector line (hidden on last and on mobile) */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-5 left-[60%] w-[80%] h-px bg-brand-200 dark:bg-brand-800" />
                )}
                <div className="w-14 h-14 rounded-2xl gradient-bg-subtle flex items-center justify-center mx-auto mb-4">
                  <step.icon size={26} className="text-brand-500" />
                </div>
                <h3 className="font-bold text-[var(--color-text)] mb-2">{step.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Card className="text-center py-12 relative overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
          </div>
          <div className="flex items-center justify-center mb-4">
            <Shield size={32} className="text-brand-500" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)] mb-3">
            Start Your Wellness Journey Today
          </h2>
          <p className="text-[var(--color-text-secondary)] max-w-lg mx-auto mb-8">
            Free, private, and designed to help you become more aware of your mental health
            patterns.
          </p>
          <Link to="/register" className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2">
            Create Free Account
            <ArrowRight size={18} />
          </Link>
        </Card>
      </section>
    </div>
  );
}
