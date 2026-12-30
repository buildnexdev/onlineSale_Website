import { useEffect } from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function AuthGate({ reason, go, children }) {
  const { user, requireAuth } = useShop();

  useEffect(() => {
    if (!user) requireAuth(reason, { go });
  }, [user, reason, go, requireAuth]);

  if (!user) {
    return (
      <div className="wrap empty">
        {reason}
        <div style={{ marginTop: 16 }}>
          <button className="btn" type="button" onClick={() => requireAuth(reason, { go })}>Login</button>
        </div>
      </div>
    );
  }

  return children;
}
