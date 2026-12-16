import { ReactNode } from 'react';
import { CircularProgress, Skeleton } from '@mui/material';

import Loading from '@/components/loading/Loading';
import { useB3Lang } from '@/lib/lang';

import { SpinCenter, SpinContext } from './styled';

interface B3SpinProps {
  isSpinning: boolean | undefined;
  children: ReactNode;
  pageSkeleton?: boolean;
  button?: boolean;
  tip?: string;
  size?: number;
  isCloseLoading?: boolean;
  background?: string;
  spinningHeight?: number | string;
  isFlex?: boolean;
  transparency?: string;
}

export default function B3Spin(props: B3SpinProps) {
  const {
    isSpinning,
    children,
    pageSkeleton,
    button,
    tip = 'loading',
    size,
    isCloseLoading,
    background,
    spinningHeight,
    isFlex,
    transparency = '1',
  } = props;

  const compact = Boolean(button || size || isCloseLoading || tip === '');
  const b3Lang = useB3Lang();

  return (
    <SpinContext
      isFlex={isFlex}
      height={spinningHeight}
      style={isSpinning && pageSkeleton ? { minHeight: 'min(480px, 60vh)' } : undefined}
    >
      {isSpinning && (pageSkeleton || !compact) && (
        <Loading embedded backColor={background === 'transparent' ? undefined : background} />
      )}
      {isSpinning && !pageSkeleton && compact && (
        <SpinCenter
          role="progressbar"
          aria-label={b3Lang('global.tips.loading')}
          background={background}
          transparency={transparency}
        >
          {button ? (
            <CircularProgress aria-hidden="true" size={size || 16} />
          ) : (
            <Skeleton
              variant="rounded"
              width="60%"
              height={size || 12}
              sx={{ maxWidth: 140, borderRadius: '999px' }}
            />
          )}
        </SpinCenter>
      )}
      {children}
    </SpinContext>
  );
}
