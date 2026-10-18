import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AICompanionWidget } from './components/AICompanionWidget';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AppRoutes />
      </main>
      <Footer />
      {/* Floating Groq-powered AI Wellness Companion */}
      <AICompanionWidget />
    </div>
  );
}
