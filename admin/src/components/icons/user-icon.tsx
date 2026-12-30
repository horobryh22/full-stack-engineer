import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function UserIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="10" cy="6.5" r="3.2" />
      <path d="M3.8 17c.6-3.4 3-5 6.2-5s5.6 1.6 6.2 5" />
    </LineIcon>
  );
}
