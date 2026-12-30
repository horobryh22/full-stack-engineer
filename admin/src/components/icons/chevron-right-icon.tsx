import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function ChevronRightIcon(props: IconProps) {
  return (
    <LineIcon width="16" height="16" viewBox="0 0 16 16" strokeWidth="1.8" {...props}>
      <path d="M6 3.5 10.5 8 6 12.5" />
    </LineIcon>
  );
}
