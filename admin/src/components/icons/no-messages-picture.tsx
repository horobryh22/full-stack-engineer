import type { IconProps } from './icon-props.ts';

export function NoMessagesPicture(props: IconProps) {
  return (
    <svg aria-hidden="true" width="132" height="100" viewBox="0 0 132 100" fill="none" {...props}>
      <path
        d="M44 8h66a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14h-2v14L92 62H44a14 14 0 0 1-14-14V22A14 14 0 0 1 44 8z"
        fill="#D5F1E6"
      />
      <path
        d="M20 36h50a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12H36L22 94V82h-2A12 12 0 0 1 8 70V48a12 12 0 0 1 12-12z"
        fill="#FFFFFF"
        stroke="#A9CFC1"
        strokeWidth="2"
      />
      <path d="m41 67 8-16" stroke="#0A6E58" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
