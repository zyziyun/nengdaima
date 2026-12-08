// Design tokens for every shell. Web reads the same Radix scales as CSS variables in src/styles/global.css;
// native and mini program shells import this object. Source: Radix Colors, https://www.radix-ui.com/colors
import { blue, slate, green, amber, red } from '@radix-ui/colors';
import type { Label } from './labels';

export const color = {
  canvas: blue.blue2,
  surface: slate.slate1,
  surface2: slate.slate2,
  line: slate.slate6,
  lineSoft: slate.slate4,
  ink: slate.slate12,
  ink2: slate.slate11,
  brand: blue.blue11,
  brandStrong: blue.blue12,
  brandLine: blue.blue7,
  focus: blue.blue11,
  brandTint: blue.blue3,
  onBrand: slate.slate1,
  noteTint: amber.amber2,
  noteLine: amber.amber7,
};

/** Per label: tint background, strong text for badges (step 12), ink for large text and marks (step 11). */
export const labelColor: Record<Label, { tint: string; line: string; strong: string; ink: string; mark: string }> = {
  ok: { tint: green.green3, line: green.green11, strong: green.green12, ink: green.green11, mark: green.green11 },
  depends: { tint: amber.amber3, line: amber.amber11, strong: amber.amber12, ink: amber.amber11, mark: amber.amber11 },
  banned: { tint: red.red3, line: red.red11, strong: red.red12, ink: red.red11, mark: red.red11 },
  unknown: { tint: slate.slate3, line: slate.slate11, strong: slate.slate12, ink: slate.slate11, mark: slate.slate11 },
};

export const size = { bodyMobile: 17, bodyDesktop: 18, tap: 48, radius: 16 };
