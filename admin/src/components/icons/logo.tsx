import type { IconProps } from './icon-props.ts';

export function Logo(props: IconProps) {
  return (
    <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" {...props}>
      <rect width="40" height="40" rx="12" fill="#7FE0BF" />
      <path d="M10 11h20v15H19l-5 4.5V26h-4z" fill="#0B2A24" />
      <path d="m18 22 4-7" stroke="#7FE0BF" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
