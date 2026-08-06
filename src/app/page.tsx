import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { TournamentDashboard } from "@/components/features/tournament/TournamentDashboard";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <TournamentDashboard />
      <SiteFooter />
    </div>
  );
}
