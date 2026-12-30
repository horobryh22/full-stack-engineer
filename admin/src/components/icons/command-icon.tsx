import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function CommandIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 5.5 8.5 10 4 14.5M10.5 15h6" />
    </LineIcon>
  );
}
