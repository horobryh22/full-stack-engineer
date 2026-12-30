import type { Role } from '../api/types.ts';

const photoReply = /^\[фото\] (https?:\/\/\S+)$/;

export function getPhotoUrl(role: Role, text: string) {
  return role === 'assistant' ? photoReply.exec(text)?.[1] : undefined;
}
