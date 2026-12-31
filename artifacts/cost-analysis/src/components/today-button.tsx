// Feature Batch 2 (owner approved 2026-12-31): one tap fills a date box with today's date (Lagos).
import { Button } from "@/components/ui/button";

export function lagosToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }); // yyyy-mm-dd
}

export function TodayButton({ onPick, disabled, className = "" }: { onPick: (yyyyMmDd: string) => void; disabled?: boolean; className?: string }) {
  return (
    <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onPick(lagosToday())}
      className={`shrink-0 text-xs px-2.5 h-9 md:h-7 !min-h-0 ${className}`} data-testid="today-button">
      Today
    </Button>
  );
}
