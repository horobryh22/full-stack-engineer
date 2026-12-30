import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function ChatIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 4h14v10H9.5L6 17v-3H3z" />
    </LineIcon>
  );
}
