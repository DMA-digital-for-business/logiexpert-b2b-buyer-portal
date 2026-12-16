import styled from '@emotion/styled';

interface SpinCenterProps {
  background?: string;
  transparency?: string;
}

const SpinCenter = styled('div')<SpinCenterProps>(({ background, transparency }) => ({
  position: 'absolute',
  overflow: 'hidden',
  '@media (prefers-reduced-motion: reduce)': {
    '& .MuiSkeleton-root, & .MuiCircularProgress-root, & .MuiCircularProgress-circle': {
      animation: 'none',
    },
  },
  zIndex: 100,
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: background || `rgba(255, 255, 255, ${transparency})`,
}));

interface SpinContextProps {
  height?: number | string;
  isFlex?: boolean;
}

const SpinContext = styled('div')<SpinContextProps>(({ height, isFlex = true }) => ({
  position: 'relative',
  height: height || '100%',
  width: '100%',
  display: isFlex ? 'flex' : 'block',
}));

export { SpinCenter, SpinContext };
