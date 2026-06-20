import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans flex flex-col">
      {/* Navigation */}
      <nav className="flex justify-between items-center p-6 max-w-6xl mx-auto w-full" aria-label="Main Navigation">
        <div className="font-bold text-2xl tracking-tight text-green-700 flex items-center gap-2">
          <span aria-hidden="true">🌱</span> FootSense
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard" className="text-gray-600 hover:text-green-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 rounded px-2 py-1">
            Dashboard
          </Link>
          <Link href="/log" className="text-gray-600 hover:text-green-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 rounded px-2 py-1">
            Log Entry
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 leading-tight">
            Understand.<br className="md:hidden" /> Track.<br className="md:hidden" /> <span className="text-green-600">Reduce.</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            Privacy-first carbon footprint intelligence platform that helps individuals measure, visualize, and reduce their carbon footprint.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link
              href="/log"
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 text-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
              aria-label="Start Tracking your footprint"
            >
              Start Tracking
            </Link>
            <Link
              href="/dashboard"
              className="bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-200 font-bold py-4 px-8 rounded-lg shadow-sm transition-all text-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
              aria-label="View Dashboard"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white px-4 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to make an impact</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-green-200 transition-colors">
              <div className="text-4xl mb-4" aria-hidden="true">🔍</div>
              <h3 className="text-xl font-bold mb-2">1. Understand your impact</h3>
              <p className="text-gray-600">Get a clear picture of exactly where your carbon emissions are coming from across transport, electricity, and diet.</p>
            </div>
            
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-green-200 transition-colors">
              <div className="text-4xl mb-4" aria-hidden="true">📝</div>
              <h3 className="text-xl font-bold mb-2">2. Track daily emissions</h3>
              <p className="text-gray-600">Log your daily activities in seconds. Our streamlined interface makes daily tracking a frictionless habit.</p>
            </div>
            
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-green-200 transition-colors">
              <div className="text-4xl mb-4" aria-hidden="true">📊</div>
              <h3 className="text-xl font-bold mb-2">3. Compare against benchmarks</h3>
              <p className="text-gray-600">Contextualize your footprint by comparing it directly against national and global per-capita averages.</p>
            </div>
            
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-green-200 transition-colors">
              <div className="text-4xl mb-4" aria-hidden="true">💡</div>
              <h3 className="text-xl font-bold mb-2">4. Reduce with actionable insights</h3>
              <p className="text-gray-600">Receive deterministic, actionable recommendations on potential savings to actively lower your footprint.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="py-24 bg-gray-900 text-white px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="text-5xl mb-6" aria-hidden="true">🔒</div>
          <h2 className="text-3xl md:text-5xl font-bold">100% Privacy-First Architecture</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Your data is yours. FootSense operates entirely on your device.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 text-left">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-bold text-green-400 mb-2">Local-first architecture</h3>
              <p className="text-gray-400 text-sm">We don&apos;t rely on databases. All calculations happen instantly on your machine.</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-bold text-green-400 mb-2">No account required</h3>
              <p className="text-gray-400 text-sm">No sign-ups, no passwords, no email collection. Start tracking instantly.</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-bold text-green-400 mb-2">Browser-only storage</h3>
              <p className="text-gray-400 text-sm">Your footprints are securely stored directly in your browser&apos;s local storage.</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-bold text-green-400 mb-2">No personal data collection</h3>
              <p className="text-gray-400 text-sm">Zero third-party analytics or advertising SDKs. Your habits remain entirely private.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 py-12 px-4 border-t border-gray-200">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-gray-600">
          <div className="flex flex-col items-center md:items-start">
            <div className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2">
              <span aria-hidden="true">🌱</span> FootSense
            </div>
            <p>Copyright © 2026. All rights reserved.</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 text-xs uppercase tracking-wider font-semibold text-gray-500">
            <span>Built with Next.js</span>
            <span>•</span>
            <span>TypeScript</span>
            <span>•</span>
            <span>Tailwind</span>
            <span>•</span>
            <span>Recharts</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
