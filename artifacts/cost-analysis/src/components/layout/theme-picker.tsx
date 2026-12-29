import { Check } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { THEMES, DEFAULT_THEME, useTheme } from "./theme-provider";

/** "Choose your theme": four choices, Glass marked Default. Saved on this device. */
export function ThemePickerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { themeName, setThemeName } = useTheme();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl" data-testid="theme-picker">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Choose your theme</DialogTitle>
          <DialogDescription>
            Your choice is saved on this phone or computer. Printed invoices and reports stay white.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEMES.map(t => {
            const selected = t.name === themeName;
            return (
              <button
                key={t.name}
                type="button"
                aria-pressed={selected}
                data-testid={`theme-option-${t.name}`}
                // Owner video 2026-12-29: the box closes by itself once a theme is chosen.
                onClick={() => { setThemeName(t.name); onOpenChange(false); }}
                className={`text-left rounded-xl p-2.5 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selected ? "border-primary ring-1 ring-primary bg-primary/10" : "border-border hover:bg-accent/50"
                }`}
              >
                <span className="flex h-16 rounded-lg overflow-hidden border border-border">
                  {t.swatches.map(c => <span key={c} className="flex-1" style={{ background: c }} />)}
                </span>
                <span className="mt-2.5 flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{t.label}</span>
                  {t.name === DEFAULT_THEME && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/15 text-primary">Default</span>
                  )}
                  {selected && <Check className="ml-auto w-4 h-4 text-primary" aria-label="Chosen" />}
                </span>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
