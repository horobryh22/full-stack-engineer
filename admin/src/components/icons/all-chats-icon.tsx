import type { IconProps } from './icon-props.ts';
import { LineIcon } from './line-icon.tsx';

export function AllChatsIcon(props: IconProps) {
  return (
    <LineIcon strokeWidth="1.6" {...props}>
      <path d="M3 4.5h10v7H7l-2.6 2.2v-2.2H3z" />
      <path d="M15.5 8H17v7h-1.4v2L13 15H9.5" />
    </LineIcon>
  );
}
