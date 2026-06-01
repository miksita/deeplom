'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!/^(?=.*\d)[A-Za-z\d]{6,}$/.test(login)) {
      setMessage("Логин должен быть минимум 6 символов и содержать хотя бы одну цифру");
      return;
    }

    if (password.length < 8) {
      setMessage("Пароль должен быть минимум 8 символов");
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, email, password, fullName, phone }),
      });

      const data = await res.json();

      if (data.error) {
        setMessage(data.error);
      } else {
        setMessage(`Пользователь ${data.login} успешно зарегистрирован!`);
        setLogin('');
        setEmail('');
        setPassword('');
        setFullName('');
        setPhone('');
      }
    } catch (err) {
      console.error(err);
      setMessage("Ошибка сервера");
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-white mb-2">Регистрация</h1>
          <p className="text-zinc-400 text-sm">Создайте новый аккаунт</p>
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
            <label className="block text-sm font-medium text-zinc-300 mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Полное имя</label>
            <input
              type="text"
              placeholder="Иван Иванов"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-full text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Телефон</label>
            <input
              type="tel"
              placeholder="+7 999 999 99 99"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-full text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-zinc-800/50 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md mt-6"
          >
            Зарегистрироваться
          </button>
        </form>

        {message && (
          <div className="mt-6 p-3 bg-zinc-800/30 border border-zinc-700 rounded-xl">
            <p className={`text-sm text-center ${message.includes('Ошибка') || message.includes('должен') ? 'text-red-500' : 'text-green-500'}`}>
              {message}
            </p>
          </div>
        )}

        <p className="text-center text-zinc-400 text-sm mt-6">
          Уже есть аккаунт?{' '}
          <Link href="/login" className="text-white font-medium hover:text-zinc-300 transition">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}