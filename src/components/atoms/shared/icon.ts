import type { LucideIcon, LucideProps } from 'lucide-react';

export type { LucideIcon };

/** Icon grid from design-system.md, section 7: 12px in badges, 16px in buttons, 20px in navigation. */
export const ICON_SIZE = { sm: 12, md: 16, lg: 20 } as const;
export type IconSize = keyof typeof ICON_SIZE;

/** Outline, 1.6px stroke at any size, round caps, in the text colour of its element. */
export function iconProps(size: IconSize): LucideProps {
  return {
    size: ICON_SIZE[size],
    strokeWidth: 1.6,
    absoluteStrokeWidth: true,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    color: 'currentColor',
    focusable: 'false',
  };
}
