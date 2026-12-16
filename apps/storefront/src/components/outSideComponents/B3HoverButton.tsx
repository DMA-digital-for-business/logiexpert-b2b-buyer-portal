import { useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box, Button, SxProps } from '@mui/material';

import {
  CART_URL,
  CHECKOUT_URL,
  FINISH_QUOTE_DEFAULT_VALUE,
  TRANSLATION_FINISH_QUOTE_VARIABLE,
} from '@/constants';
import { useGetButtonText } from '@/hooks/useGetButtonText';
import { useMobile } from '@/hooks/useMobile';
import { type SetOpenPage } from '@/pages/SetOpenPage';
import { CustomStyleContext } from '@/shared/customStyleButton';
import { useAppSelector } from '@/store';

import {
  getHoverColor,
  getLocation,
  getPosition,
  getStyles,
  setMUIMediaStyle,
  splitCustomCssValue,
} from './utils/b3CustomStyles';

interface B3HoverButtonProps {
  isOpen: boolean;
  productQuoteEnabled: boolean;
  cartQuoteEnabled: boolean;
  setOpenPage: SetOpenPage;
}

export default function B3HoverButton(props: B3HoverButtonProps) {
  const { isOpen, setOpenPage, productQuoteEnabled, cartQuoteEnabled } = props;
  const hasDraft = useAppSelector(({ quoteInfo }) => quoteInfo.draftQuoteList.length > 0);
  const { pathname } = window.location;
  const onCart = pathname === CART_URL || /\/cart(?:\.php)?\/?$/.test(pathname);
  const [cartActions, setCartActions] = useState<Element | null>(() =>
    onCart ? document.querySelector('[data-cart-totals] .cart-actions') : null,
  );

  useEffect(() => {
    if (!onCart || !hasDraft) return undefined;
    const totals = document.querySelector('[data-cart-totals]');
    if (!totals) return undefined;

    // Stencil replaces the summary on every quantity change.
    const sync = () => setCartActions(totals.querySelector('.cart-actions'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(totals, { childList: true });
    return () => observer.disconnect();
  }, [onCart, hasDraft]);

  const {
    state: { floatingAction },
  } = useContext(CustomStyleContext);

  const [isMobile] = useMobile();

  const {
    text = '',
    color = '#3385d6',
    customCss = '',
    location = 'bottomRight',
    horizontalPadding = '',
    verticalPadding = '',
    enabled = false,
  } = floatingAction;

  const buttonText = useGetButtonText(
    TRANSLATION_FINISH_QUOTE_VARIABLE,
    text,
    FINISH_QUOTE_DEFAULT_VALUE,
  );

  const buttonLocation = getLocation(location);

  const cssInfo = splitCustomCssValue(customCss);
  const {
    cssValue,
    mediaBlocks,
  }: {
    cssValue: string;
    mediaBlocks: string[];
  } = cssInfo;
  const MUIMediaStyle = setMUIMediaStyle(mediaBlocks);

  const defaultSx: SxProps = {
    backgroundColor: color,
    padding: '6px 16px',
    ...getStyles(cssValue),
  };

  const positionStyles = isMobile
    ? {
        top: buttonLocation.vertical === 'top' ? '8px' : 'auto',
        bottom: buttonLocation.vertical === 'bottom' ? '8px' : 'auto',
        left: '8px',
        right: '8px',
      }
    : getPosition(horizontalPadding, verticalPadding, location);

  if (pathname.includes(CHECKOUT_URL) || !hasDraft || isOpen || !enabled) return null;
  if (onCart ? !cartQuoteEnabled : !productQuoteEnabled) return null;

  const finishButton = (
    <Button
      className="b2b-finish-quote"
      sx={{
        ':hover': {
          backgroundColor: getHoverColor(color, 0.2),
        },
        ...defaultSx,
        ...MUIMediaStyle,
      }}
      onClick={() => {
        setOpenPage({
          isOpen: true,
          openUrl: '/quoteDraft',
          params: {
            quoteBtn: 'open',
          },
        });
      }}
      variant="contained"
    >
      {buttonText}
    </Button>
  );

  if (onCart && cartActions) {
    const mobileActions = document.querySelector('.cart-mobile-actions__buttons');
    return (
      <>
        {createPortal(finishButton, cartActions)}
        {mobileActions && createPortal(finishButton, mobileActions)}
      </>
    );
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        display: 'flex',
        justifyContent: buttonLocation.horizontal === 'left' ? 'flex-start' : 'flex-end',
        zIndex: 999,
        'body.has-activeModal &, body.is-closingModal &': { display: 'none' },
        // A nested Reveal can close while the confirmation remains open.
        'body:has(.modal.open) &': { display: 'none' },
        width: 'auto',
        ...positionStyles,
      }}
    >
      {finishButton}
    </Box>
  );
}
