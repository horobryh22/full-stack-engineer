import type { IconProps } from './icon-props.ts';

export function BotSign(props: IconProps) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M2 3h16v12H9l-4 3.5V15H2z" fill="#7FE0BF" />
      <path d="m8.5 12 3-6" stroke="#0B2A24" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
