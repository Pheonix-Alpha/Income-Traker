import { useState, useEffect } from "react";
import { supabase } from "./SuperbaseClient";
import Auth from "./components/Auth";
import Home from "./pages/Home";
import "./App.css";

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Check session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const subscription = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      if (subscription && typeof subscription.unsubscribe === "function") {
        subscription.unsubscribe();
      }
    };
  }, []);

  return (
    <div>
      {session?.user ? (
        // ✅ Pass user directly to Home
        <Home user={session.user} onLogout={async () => {
          await supabase.auth.signOut();
          setSession(null);
        }} />
      ) : (
        <Auth onAuth={(session) => setSession(session)} />
      )}
    </div>
  );
}
