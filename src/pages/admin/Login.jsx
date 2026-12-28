
import { useState } from "react";
import { signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const cleanEmail = email.trim();

        try {
            await setPersistence(auth, browserSessionPersistence);
            const { user } = await signInWithEmailAndPassword(auth, cleanEmail, password);
            const profile = await getDoc(doc(db, "users", user.uid));
            if (!profile.exists()) {
                await signOut(auth);
                setError(`This account has no admin access. Ask an admin to add this account ID: ${user.uid}`);
                return;
            }
            navigate("/admin");
        } catch (err) {
            console.error("Login error:", err);

            if (err.code === "auth/wrong-password") {
                setError("Incorrect password. Please check and try again.");
            } else if (err.code === "auth/user-not-found") {
                setError("No user found with this email address.");
            } else if (err.code === "auth/invalid-credential") {
                setError("Invalid login credentials. Please check your email and password.");
            } else if (err.code === "auth/too-many-requests") {
                setError("Access blocked due to multiple failed login attempts. Please try again later.");
            } else {
                setError(err.message || "Login failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-brand-bg text-brand-text font-sans">
            <div className="bg-brand-surface p-7 sm:p-10 rounded-3xl shadow-xl w-full max-w-md border border-zinc-200 relative">
                <img src="/logo.svg" alt="" width="182" height="151" className="h-16 w-auto mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-center mb-2">Lahiru Enterprises</h2>
                <p className="text-center text-brand-muted mb-8">Admin Panel Login</p>

                {error && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm text-center border border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg bg-zinc-50 border border-zinc-300 text-brand-text placeholder-zinc-500 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent transition-all"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-zinc-50 border border-zinc-300 text-brand-text placeholder-zinc-500 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent transition-all"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-accent text-brand-bg font-bold py-3 rounded-lg hover:bg-brand-accent-light transition-colors disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>
            </div>
        </div>
    );
}
