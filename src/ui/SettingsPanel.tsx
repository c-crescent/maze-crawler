/** The gear button and the settings card it opens (the action layout for now). */

import type { Game, View } from "../app/game";
import { LAYOUT_PREFS, type LayoutPref } from "../app/settings";

const GEAR =
  "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4.9a7.6 7.6 0 0 0-1.7-1L15 3.4h-4l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-.9-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-.9a7.6 7.6 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4.9 2-3.4z";

const LABELS: Record<LayoutPref, { name: string; note: string }> = {
  auto: { name: "Auto", note: "List in landscape, wheel in portrait" },
  list: { name: "List", note: "Actions in a list on the right, with keys" },
  wheel: { name: "Wheel", note: "Round buttons around End turn" },
};

export function SettingsButton({ ctl }: { ctl: Game }) {
  return (
    <button
      type="button"
      class="icon gear"
      aria-label="Settings"
      title="Settings"
      onClick={() => ctl.setSettingsOpen(true)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={GEAR} />
      </svg>
    </button>
  );
}

export function SettingsPanel({ ctl, view }: { ctl: Game; view: View }) {
  if (!view.settingsOpen) return null;
  return (
    <div class="settings-backdrop">
      <div class="card settings" role="dialog" aria-label="Settings">
        <h2>Settings</h2>
        <fieldset>
          <legend>Action layout</legend>
          {LAYOUT_PREFS.map((pref) => (
            <label key={pref}>
              <input
                type="radio"
                name="layout"
                checked={view.settings.layout === pref}
                onChange={() => ctl.setLayoutPref(pref)}
              />
              <span>
                {LABELS[pref].name}
                <small>{LABELS[pref].note}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <div class="confirm-row">
          <button type="button" class="primary" onClick={() => ctl.setSettingsOpen(false)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
