import { useState } from "react";
import { supabase } from "../SuperbaseClient.js";

export default function Auth({ onAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

  try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
      onAuth();
    } catch (err) {
      setError(err.message);
    }
  }

    // ✅ Google login
  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
    if (error) setError(error.message);
  }




  return (
    <div className="flex md:pt-15 justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-indigo-200 p-4">
      <div className="w-full max-w-sm min-h-full md:min-h-sm bg-white shadow-xl rounded-2xl p-6 sm:p-8">
        <h2 className="text-2xl pb-5 sm:text-3xl font-bold mb-6 text-center text-gray-800">
          {isLogin ? "Signin" : "Sign Up"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full pb-3 px-4 py-2 sm:py-3 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full pb-3 px-4 py-2 sm:py-3 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 sm:py-3 rounded-lg hover:bg-indigo-700 transition font-medium text-sm sm:text-base"
          >
            {isLogin ? "Signin" : "Sign Up"}
          </button>
        </form>

        {error && (
          <p className="text-red-500 text-xs sm:text-sm mt-4 text-center">{error}</p>
        )}

         {/* Google Login */}
        <button
          onClick={handleGoogleLogin}
          className="mt-4 w-full bg-red-500 text-white py-2 sm:py-3 rounded-lg hover:bg-red-600 transition font-medium text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </button>

        <p className="mt-6 text-center text-gray-600 text-sm sm:text-base">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-600 hover:underline font-medium"
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}
