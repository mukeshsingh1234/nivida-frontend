import { iconProps, type IconSize, type LucideIcon } from '../shared/icon';

export interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  /** Only when the icon is the only content of its element; otherwise it is hidden from screen readers. */
  label?: string;
}

export function Icon({ icon: Svg, size = 'md', label }: IconProps) {
  if (label) return <Svg {...iconProps(size)} role="img" aria-label={label} />;
  return <Svg {...iconProps(size)} aria-hidden="true" />;
}
