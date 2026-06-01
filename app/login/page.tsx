'use client';
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const res = await signIn("credentials", {
            redirect: false,
            login,
            password,
        });

        if (res?.error) {
            setError("Неверный логин или пароль");
        } else {
            router.push("/dashboard");
        }
    }

    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
            <div className="w-full max-w-md bg-zinc-900 rounded-2xl p-8 shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-semibold text-white mb-2">Вход</h1>
                    <p className="text-zinc-400 text-sm">Войдите в свой аккаунт</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-1">Логин</label>
                        <input
                            type="text"
                            placeholder="Ваш логин"
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-full text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-1">Пароль</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-full text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 bg-zinc-800/50 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md mt-4"
                    >
                        Войти
                    </button>
                </form>

                {error && (
                    <p className="mt-4 text-center text-red-500 text-sm">{error}</p>
                )}

                <p className="text-center text-zinc-400 text-sm mt-6">
                    Нет аккаунта?{' '}
                    <Link href="/register" className="text-white font-medium hover:text-zinc-300 transition">
                        Зарегистрироваться
                    </Link>
                </p>
            </div>
        </div>
    );
}