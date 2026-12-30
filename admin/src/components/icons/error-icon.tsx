import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function ErrorIcon(props: IconProps) {
  return (
    <LineIcon viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <path d="M12 6v7.5M12 17.6v.1" />
    </LineIcon>
  );
}
