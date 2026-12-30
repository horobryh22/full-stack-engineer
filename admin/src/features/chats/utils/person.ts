import type { Chat } from '../api/types.ts';

const personColors = [
  { background: '#FFD5C6', text: '#8A2F14', dot: '#E4683F' },
  { background: '#CFE1FF', text: '#1B4487', dot: '#3F7FE0' },
  { background: '#FFE3A0', text: '#694600', dot: '#D49A10' },
  { background: '#E3D8FF', text: '#50318C', dot: '#8761DB' },
];

export type Person = {
  name: string;
  username: string | null;
  initials: string;
  color: (typeof personColors)[number];
};

const firstCharacter = (text: string) => Array.from(text)[0];

export function toPerson({ id, firstName, lastName, username }: Chat): Person {
  const color = personColors[Math.abs(id) % personColors.length];
  const nameParts = [firstName, lastName].filter((part) => part !== null && part !== '') as string[];

  if (nameParts.length > 0) {
    return {
      name: nameParts.join(' '),
      username: username && `@${username}`,
      initials: nameParts.map(firstCharacter).join('').toUpperCase(),
      color,
    };
  }
  if (username) {
    return { name: `@${username}`, username: null, initials: firstCharacter(username).toUpperCase(), color };
  }
  return { name: 'Без имени', username: null, initials: '?', color };
}
