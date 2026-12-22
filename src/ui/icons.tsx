/** Single-line icons on a 24 x 24 grid (UI doc, U3 b). */
const PATHS: Record<string, string> = {
  you: 'M5 20 L5 11 C5 6 8 3 12 3 C16 3 19 6 19 11 L19 20 L14 20 L14 13 L16.5 11 M5 20 L10 20 L10 13 L7.5 11 M12 3 L12 9',
  cleave: 'M5 20 L15 8 M13 4 C19 4 21 9 20 13 L13 10 Z',
  smite: 'M13 2 L6 13 L11 13 L9 22 L18 10 L12.5 10 Z',
  hammer: 'M6 5 L18 5 L18 11 L6 11 Z M12 11 L12 21',
  totem: 'M8 3 L16 3 L16 21 L8 21 Z M8 9 L16 9 M8 15 L16 15 M10.5 6 L10.6 6 M13.5 6 L13.6 6 M10 12 L14 12',
  shield: 'M12 3 L19 6 L19 12 C19 17 15 20 12 21 C9 20 5 17 5 12 L5 6 Z',
  blood: 'M12 3 C15 8 18 11 18 15 A6 6 0 0 1 6 15 C6 11 9 8 12 3 Z',
  flame: 'M12 3 C13 7 17 9 17 14 A5 5 0 0 1 7 14 C7 11 9 10 9 7 C11 8 12 6 12 3 Z',
  vortex: 'M12 12 C14 10 17 12 16 15 C15 19 8 19 7 14 C6 8 13 5 18 8',
  ice: 'M12 3 L12 21 M4 7.5 L20 16.5 M20 7.5 L4 16.5',
  skin: 'M6 4 L18 4 L20 9 L18 20 L6 20 L4 9 Z M4 9 L20 9 M12 9 L12 20',
  aura: 'M12 8 A4 4 0 1 0 12.01 8 M12 2 L12 4 M12 20 L12 22 M2 12 L4 12 M20 12 L22 12 M5 5 L6.5 6.5 M17.5 17.5 L19 19 M5 19 L6.5 17.5 M17.5 6.5 L19 5',
  cry: 'M4 10 L8 10 L14 5 L14 19 L8 14 L4 14 Z M17 9 C18.5 11 18.5 13 17 15 M19.5 7 C22 10 22 14 19.5 17',
  rage: 'M5 19 L9 5 L12 12 L15 5 L19 19 M8 19 L16 19',
  hook: 'M12 3 L12 14 A4 4 0 1 1 6 14 M6 14 L4 16 M6 14 L8 16',
  fist: 'M6 11 L6 8 A1.5 1.5 0 0 1 9 8 L9 7 A1.5 1.5 0 0 1 12 7 L12 7 A1.5 1.5 0 0 1 15 7 L15 8 A1.5 1.5 0 0 1 18 8 L18 14 C18 18 15 20 12 20 C8 20 6 17 6 14 Z',
  sword: 'M18 3 L21 3 L21 6 L9 18 M6 15 L12 21 M7 19 L4 22',
  fang: 'M4 6 L20 6 L17 10 L15 18 L12 10 L9 18 L7 10 Z',
  claw: 'M6 4 C5 11 7 17 9 20 M12 4 C11 11 12 17 14 20 M18 4 C17 11 17 16 19 19',
  bow: 'M6 3 C16 6 16 18 6 21 M6 3 L6 21 M3 12 L20 12 M17 9 L20 12 L17 15',
  horns: 'M4 4 C4 10 7 11 9 11 L15 11 C17 11 20 10 20 4 M8 11 L9 18 L12 21 L15 18 L16 11 M10 14 L10.1 14 M14 14 L14.1 14',
  crown: 'M4 18 L3 7 L8 11 L12 4 L16 11 L21 7 L20 18 Z M4 21 L20 21',
  flask: 'M9 3 L15 3 M10 3 L10 9 L5 18 A2 2 0 0 0 7 21 L17 21 A2 2 0 0 0 19 18 L14 9 L14 3 M7.5 14 L16.5 14',
  wait: 'M7 3 L17 3 M7 21 L17 21 M8 3 C8 9 16 15 16 21 M16 3 C16 9 8 15 8 21',
  advance: 'M12 21 L12 4 M6 10 L12 4 L18 10 M7 21 L17 21',
  flee: 'M10 4 L4 4 L4 20 L10 20 M9 12 L20 12 M16 8 L20 12 L16 16',
};
export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" class="icon">
      <path d={PATHS[name] ?? PATHS.sword} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
