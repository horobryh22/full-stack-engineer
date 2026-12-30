import { Avatar } from 'antd';
import type { Person } from '../../utils/person.ts';

export function PersonAvatar({ person, size }: { person: Person; size: number }) {
  return (
    <Avatar
      aria-hidden
      size={size}
      style={{
        flex: 'none',
        background: person.color.background,
        color: person.color.text,
        fontSize: size === 40 ? 15 : 14,
        fontWeight: 700,
      }}
    >
      {person.initials}
    </Avatar>
  );
}
