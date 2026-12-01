import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { auth } from './firebase';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard.tsx';

const ADMIN_UID = '0nEtG1SiWQPMZIxuIZB1rDmjC7o1';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && currentUser.uid === ADMIN_UID) {
        setUser(currentUser);
      } else {
        if (currentUser) {
          await signOut(auth);
        }
        setUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <h2 style={{ textAlign: 'center' }}>Loading...</h2>;
  }

  return user ? <AdminDashboard /> : <AdminLogin />;
}

export default App;