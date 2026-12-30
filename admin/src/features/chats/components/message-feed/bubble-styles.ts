import type { CSSProperties } from 'react';
import type { BubbleItemType } from '@ant-design/x';
import type { Message } from '../../api/types.ts';
import { getPhotoUrl } from '../../utils/photo.ts';

const commandStyle: CSSProperties = {
  color: 'var(--ant-color-primary)',
  fontFamily: "'JetBrains Mono', ui-monospace, Menlo, monospace",
  fontSize: 14,
  fontWeight: 500,
};

const photoStyle: CSSProperties = { padding: 0, background: 'none' };

export function bubbleStyles({ role, text }: Message, marginTop: number): BubbleItemType['styles'] {
  const fromBot = role === 'assistant';
  return {
    root: { maxWidth: 924, margin: `${marginTop}px auto 0`, padding: '0 24px', columnGap: 10 },
    body: { flex: 1, minWidth: 0, alignItems: fromBot ? 'flex-end' : 'flex-start' },
    header: { maxWidth: '100%', marginBottom: 6 },
    content: {
      maxWidth: 'min(720px, 100%)',
      minHeight: 0,
      padding: '11px 18px',
      borderRadius: fromBot ? '18px 6px 18px 18px' : '6px 18px 18px 18px',
      background: fromBot ? 'var(--ant-color-primary-bg)' : 'var(--ant-color-bg-container)',
      boxShadow: fromBot ? 'none' : '0 0 0 1px #DCE7E3, 0 6px 16px -6px rgba(11, 42, 36, 0.12)',
      fontSize: 15,
      lineHeight: '24px',
      overflowWrap: 'anywhere',
      ...(!fromBot && text.startsWith('/') && commandStyle),
      ...(getPhotoUrl(role, text) && photoStyle),
    },
  };
}
