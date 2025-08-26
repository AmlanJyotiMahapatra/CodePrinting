import { useCallback } from 'react';
import useStore from '../store';

const useNotification = () => {
  const { notification, showNotification, hideNotification } = useStore();

  const notify = useCallback((message, severity = 'info') => {
    showNotification(message, severity);
  }, [showNotification]);

  return {
    notification,
    notify,
    hideNotification,
  };
};

export default useNotification;
