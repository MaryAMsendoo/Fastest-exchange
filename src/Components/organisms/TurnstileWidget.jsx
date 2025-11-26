import React, { useEffect } from 'react';
import useTurnstile from '../../hooks/useTurnstile';
import getTurnstileSiteKey from '../../utils/getTurnstileSiteKey';

const TurnstileWidget = ({ 
  siteKey,
  onVerify, 
  onError, 
  shouldExecute = true
}) => {
  const resolvedSiteKey = siteKey || getTurnstileSiteKey();

  const { 
    isReady, 
    error, 
    renderWidget, 
    execute
  } = useTurnstile(resolvedSiteKey);

  // Initialize widget
  useEffect(() => {
    if (isReady && resolvedSiteKey) {
      renderWidget(document.createElement('div'), onVerify);
    }
  }, [isReady, resolvedSiteKey, renderWidget, onVerify]);

  // Execute when ready
  useEffect(() => {
    if (isReady && shouldExecute) {
      execute();
    }
  }, [isReady, shouldExecute, execute]);

  // Handle errors
  useEffect(() => {
    if (error && onError) {
      onError(error);
    }
  }, [error, onError]);

  // Return nothing - completely invisible
  return null;
};

export default TurnstileWidget;