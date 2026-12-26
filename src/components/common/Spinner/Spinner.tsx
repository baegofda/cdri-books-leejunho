import type { SpinnerProps } from '@/components/common/Spinner/Spinner.types';

const Spinner = ({ message }: SpinnerProps) => {
  return (
    <div className='flex flex-col items-center gap-4' role='status'>
      <span
        aria-hidden='true'
        className='size-10 animate-spin rounded-full border-4 border-palette-light-gray border-t-palette-primary motion-reduce:animate-none'
      />
      <span className='sr-only text-caption text-text-secondary motion-reduce:not-sr-only'>
        {message}
      </span>
    </div>
  );
};

export default Spinner;
