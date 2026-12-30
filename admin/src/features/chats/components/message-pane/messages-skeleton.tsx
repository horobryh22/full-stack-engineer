import styles from './messages-skeleton.module.css';

const bubbles = [
  { fromBot: true, width: '62%', lines: ['94%', '100%', '72%'] },
  { fromBot: false, width: '22%', lines: ['80%'] },
  { fromBot: true, width: '56%', lines: ['90%'] },
  { fromBot: false, width: '26%', lines: ['76%'] },
  { fromBot: true, width: '44%', lines: ['88%', '96%', '64%'] },
];

export function MessagesSkeleton() {
  return (
    <div role="status" aria-label="Загрузка" className={styles.messages}>
      {bubbles.map(({ fromBot, width, lines }) => (
        <div key={width} className={fromBot ? `${styles.message} ${styles.fromBot}` : styles.message}>
          <span className={styles.circle} />
          <div className={styles.messageBody}>
            <span className={styles.line} style={{ width: 104, height: 10 }} />
            <div className={styles.bubble} style={{ width }}>
              {lines.map((lineWidth) => (
                <span key={lineWidth} className={styles.line} style={{ width: lineWidth, height: 12 }} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
