import React, { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { useLumbungStore } from './store/useLumbungStore';

export const App: React.FC = () => {
  const init = useLumbungStore((s) => s.init);

  useEffect(() => {
    const cleanup = init();
    return cleanup;
  }, [init]);

  return <AppShell />;
};

export default App;
