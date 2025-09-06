import { useState, useEffect } from "react";
import { supabase } from "./SuperbaseClient";
import Auth from "./components/Auth";
import Home from "./pages/Home";
import "./App.css";

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    // check session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // listen for login/logout changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div>
      {session ? (
        <Home onLogout={() => setSession(null)} />
      ) : (
        <Auth onAuth={(user) => setSession({ user })} />
      )}
    </div>
  );
}
