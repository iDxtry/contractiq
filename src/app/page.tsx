import Link from "next/link";
import { FileText, Shield, Bell, BarChart3, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-blue-500/30 overflow-hidden relative">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-purple-600/20 blur-[120px] pointer-events-none" />

      <header className="container mx-auto px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            ContractIQ
          </span>
        </div>
        <div className="flex gap-4 items-center">
          <Link
            href="/login"
            className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-full backdrop-blur-md transition-all duration-300"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-24 relative z-10">
        <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 mb-8 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            Gemini-Powered Extraction Now Live
          </div>
          <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight text-white mb-8 leading-[1.1]">
            Stop missing deadlines.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-300% animate-gradient">
              Start making decisions.
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl leading-relaxed">
            Upload your contracts and let our state-of-the-art AI instantly extract key dates, obligations, and hidden risks. Never get caught by an auto-renewal again.
          </p>
          <Link
            href="/login"
            className="group relative inline-flex items-center gap-2 px-8 py-4 text-lg font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full hover:shadow-[0_0_40px_8px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all duration-300"
          >
            Start Analyzing Contracts
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-32">
          {/* Feature Card 1 */}
          <div className="group bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.08] p-8 rounded-3xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Shield className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3 text-white">AI-Powered Extraction</h3>
            <p className="text-gray-400 leading-relaxed">
              Upload a PDF and get instant extraction of parties, dates, terms, clauses, and obligations using Google Gemini.
            </p>
          </div>
          {/* Feature Card 2 */}
          <div className="group bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.08] p-8 rounded-3xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Bell className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3 text-white">Deadline Alerts</h3>
            <p className="text-gray-400 leading-relaxed">
              Automatic alerts for approaching renewals, expiring contracts, and upcoming obligations.
            </p>
          </div>
          {/* Feature Card 3 */}
          <div className="group bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.08] p-8 rounded-3xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <BarChart3 className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3 text-white">Risk Scoring</h3>
            <p className="text-gray-400 leading-relaxed">
              Every contract gets a risk score based on expiration proximity, clause gaps, and financial exposure.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
