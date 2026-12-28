import { useEffect } from 'react';
import { fetchMe } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

export function AuthBootstrap() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const clear = useAuthStore((state) => state.clear);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    void fetchMe()
      .then((user) => setUser(user))
      .catch(() => clear());
  }, [accessToken, clear, setUser]);

  return null;
}
