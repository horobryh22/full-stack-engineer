import { Button, type ButtonProps } from 'antd';
import styles from './page-button.module.css';

export function PageButton(props: ButtonProps) {
  return (
    <Button
      shape="round"
      size="large"
      className={styles.button}
      style={{ padding: props.iconPlacement === 'end' ? '0 12px 0 18px' : '0 18px 0 12px' }}
      {...(props.disabled ? { type: 'text' } : { color: 'primary', variant: 'filled' })}
      {...props}
    />
  );
}
