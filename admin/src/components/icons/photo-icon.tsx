import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function PhotoIcon(props: IconProps) {
  return (
    <LineIcon viewBox="0 0 32 32" strokeWidth="2" {...props}>
      <rect x="4" y="6" width="24" height="20" rx="4" />
      <circle cx="11.5" cy="12.5" r="2" />
      <path d="m5 23 7-6 4 3.5 5-5.5 7 7" />
    </LineIcon>
  );
}
