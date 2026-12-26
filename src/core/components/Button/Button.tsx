import type { ButtonProps } from '@/core/components/Button/types';
import { getButtonClassName } from '@/core/components/Button/utils/getButtonClassName';

const Button = ({
  label,
  variant,
  size,
  icon,
  type = 'button',
  isFullWidth,
  ...buttonProps
}: ButtonProps) => {
  return (
    <button
      className={getButtonClassName({
        variant,
        size,
        isFullWidth,
        hasIcon: Boolean(icon),
      })}
      type={type}
      {...buttonProps}
    >
      {label}
      {icon}
    </button>
  );
};

export default Button;
