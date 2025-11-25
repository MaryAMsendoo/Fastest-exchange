import React, { useEffect } from 'react';
import useTurnstile from '../../hooks/useTurnstile';

const TurnstileWidget = ({ 
  siteKey, 
  onVerify, 
  onError, 
  shouldExecute = true
}) => {
  const { 
    isReady, 
    error, 
    renderWidget, 
    execute
  } = useTurnstile(siteKey);

  // Initialize widget
  useEffect(() => {
    if (isReady && siteKey) {
      renderWidget(document.createElement('div'), onVerify);
    }
  }, [isReady, siteKey, renderWidget, onVerify]);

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