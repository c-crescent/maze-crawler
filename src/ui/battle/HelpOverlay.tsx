/** The shortcut overlay (H), for the list layout. */

import type { Game, View } from "../../app/game";
import { KEY_HELP } from "./keymap";

export function HelpOverlay({ ctl, view }: { ctl: Game; view: View }) {
  if (!view.helpOpen || !view.battle) return null;
  return (
    <div class="settings-backdrop">
      <div class="card help" role="dialog" aria-label="Keyboard shortcuts">
        <h2>Keyboard</h2>
        <p class="hint small">
          The cursor starts on the active unit. Press Z or C to command it, then move the cursor to
          a hex to preview a move, or onto a unit to see its skills.
        </p>
        <table>
          <tbody>
            {KEY_HELP.map((k) => (
              <tr key={k.keys + k.what}>
                <th scope="row">
                  <kbd>{k.keys}</kbd>
                </th>
                <td>{k.what}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div class="confirm-row">
          <button type="button" class="primary" onClick={() => ctl.setHelpOpen(false)}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
