import { useState } from "react";
import { loginRequest } from "../../../api/auth.api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const navigate = useNavigate();
    const { loadUser } = useAuth(); // ← tómalo del contexto
    const [form, setForm] = useState({
        email: "",
        password: "",
        remember: false,
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setLoading(true);

            await loginRequest({
                email: form.email,
                password: form.password,
            });

            const user = await loadUser();

            const roles = user?.roles?.map(
                (role) => role.toLowerCase().trim()
            ) ?? [];

            if (roles.includes("admin")) {
                navigate("/projects");
            } else if (roles.includes("developer")) {
                navigate("/projectsDeveloper");
            } else {
                navigate("/unauthorized");
            }
        } catch (err) {
            console.error("Login error:", err);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden p-4">

            {/* Background effects */}
            <div className="absolute inset-0 bg-grid-subtle opacity-30 pointer-events-none" />
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl" />

            <div className="relative z-10 w-full max-w-md bg-white border border-gray-200 rounded-xl p-8 shadow-sm">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 mx-auto mb-3 bg-gray-100 rounded-lg" />
                    <h1 className="text-xl font-bold">DevInsight AI</h1>
                    <p className="text-sm text-gray-500">
                        Enterprise Suite for Modern Teams
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label className="text-sm text-gray-600">Username or Email</label>
                        <input
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            type="text"
                            placeholder="name@company.com"
                            className="w-full mt-2 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-300 outline-none"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <div className="flex justify-between">
                            <label className="text-sm text-gray-600">Password</label>
                            <a href="#" className="text-xs text-blue-500">
                                Forgot?
                            </a>
                        </div>

                        <div className="relative mt-2">
                            <input
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 border rounded-lg pr-10 focus:ring-2 focus:ring-blue-300 outline-none"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-gray-500"
                            >
                                {showPassword ? "🙈" : "👁️"}
                            </button>
                        </div>
                    </div>

                    {/* Remember */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={form.remember}
                            onChange={handleChange}
                        />
                        <span className="text-sm text-gray-500">Keep me signed in</span>
                    </div>

                    {/* Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? "Authenticating..." : "Sign In"}
                    </button>
                </form>

                {/* Footer */}
                <div className="mt-6 text-center text-sm text-gray-500">
                    Don't have an account?{" "}
                    <a href="#" className="text-blue-600 font-semibold">
                        Request Access
                    </a>
                </div>
            </div>
        </div>
    );
}