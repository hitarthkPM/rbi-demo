import { ExternalLink } from "lucide-react";

import { StepCard } from "@/components/step-card";

const PAGES = [
  { label: "Notifications", url: "https://www.rbi.org.in/Scripts/NotificationUser.aspx" },
  { label: "Master Directions", url: "https://www.rbi.org.in/Scripts/BS_ViewMasterDirections.aspx" },
];

/** Where the circulars come from — the two RBI pages the Ingestion agent reads. */
export function SourceStep() {
  return (
    <StepCard number={1} title="The source — the RBI website"
              description="Every circular the bank must act on is published on these two pages. The agents read them as a person would.">
      <div className="flex flex-wrap gap-2">
        {PAGES.map((p) => (
          <a key={p.url} href={p.url} target="_blank" rel="noreferrer"
             className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm font-medium hover:bg-page">
            RBI {p.label} <ExternalLink size={13} className="text-faint" />
          </a>
        ))}
      </div>
    </StepCard>
  );
}
