import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function ChevronLeftIcon(props: IconProps) {
  return (
    <LineIcon width="16" height="16" viewBox="0 0 16 16" strokeWidth="1.8" {...props}>
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </LineIcon>
  );
}
