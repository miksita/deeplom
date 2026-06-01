export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-black relative overflow-hidden">
      <div className="absolute inset-x-0 bottom-[-70] flex justify-center pointer-events-none" style={{ height: '60%' }}>
        <div className="w-4/5 max-w-6xl h-full">
          <img 
            src="/main.svg" 
            alt="Background" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <span className="text-xl font-semibold text-white">Logo</span>
          <div className="hidden md:flex gap-6 px-8 py-3 bg-zinc-800/50 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md backdrop-blur-sm">
            <a href="/features" className="hover:text-gray-300 transition">Возможности</a>
            <a href="/docs" className="hover:text-gray-300 transition">Документация</a>
            <a href="/products" className="hover:text-gray-300 transition">Продукты</a>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <a 
            href="/login" 
            className="px-8 py-3 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            Войти
          </a>
          <a 
            href="/register" 
            className="px-8 py-3 bg-zinc-800/50 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            Создать аккаунт
          </a>
        </div>
      </nav>

      <main className="relative z-10 flex-1 flex items-start justify-center px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-4xl lg:text-5xl mb-6 leading-tight text-white">
            Исследуйте и анализируйте специализированные карты
          </h1>
          
          <p className="text-lg md:text-xl mb-10 text-zinc-400">
            От топографии до сейсмической активности. 
            <br /> Ваша рабочая область готова к загрузке.
          </p>
          
          <a 
            href="/login" 
            className="inline-block px-8 py-3 bg-zinc-800/50 text-white text-base font-medium rounded-full hover:bg-zinc-800 transition-all duration-200 shadow-sm hover:shadow-md backdrop-blur-sm"
          >
            Начать поиск
          </a>
        </div>
      </main>
    </div>
  );
}