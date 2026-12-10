import { SAVE_VERSION } from "../core/version";

export function BuildTag() {
  return (
    <div class="build-tag">
      {import.meta.env.DEV ? "dev" : "pages"} · save v{SAVE_VERSION}
    </div>
  );
}
