import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // ignores old responses while the user is still typing
    api(path)
      .then((result) => { if (current) { setData(result); setError(''); } })
      .catch((e) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}