'use client';

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { availableTariffs, type Tariff } from '@/data/tariffs';


// Фикс для иконок Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Динамический импорт для SSR
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

// Доступные стили карт OpenStreetMap
const mapStyles = {
    standard: {
        name: "Стандартная",
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    },
    dark: {
        name: "Темная",
        url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> & CartoDB'
    },
    light: {
        name: "Светлая",
        url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> & CartoDB'
    }
};

// Данные для карты по умолчанию
const defaultMapData = {
    center: [55.751244, 37.618423] as [number, number],
    zoom: 12,
    markers: [
        { 
            lat: 55.751244, 
            lng: 37.618423, 
            title: "Красная площадь", 
            description: "Главная площадь Москвы, символ России",
            category: "Достопримечательность"
        },
        { 
            lat: 55.755826, 
            lng: 37.6173, 
            title: "Московский Кремль", 
            description: "Древняя крепость, резиденция президента",
            category: "Историческое место"
        },
        { 
            lat: 55.747318, 
            lng: 37.608874, 
            title: "Москва-Сити", 
            description: "Деловой центр Москвы",
            category: "Бизнес-центр"
        },
        { 
            lat: 55.741469, 
            lng: 37.605585, 
            title: "Парк Горького", 
            description: "Центральный парк культуры и отдыха",
            category: "Парк"
        },
        { 
            lat: 55.733697, 
            lng: 37.588158, 
            title: "Новая Третьяковка", 
            description: "Музей современного искусства",
            category: "Музей"
        }
    ]
};


// Кастомные иконки для маркеров
const getMarkerIcon = (category: string) => {
    const color = {
        "Достопримечательность": "#FF5555",
        "Историческое место": "#FFA555",
        "Бизнес-центр": "#5555FF",
        "Парк": "#55FF55",
        "Музей": "#FF55FF",
        "Город": "#55FFAA"
    }[category] || "#888888";

    return L.divIcon({
        html: `<div style="
            background-color: ${color};
            width: 28px;
            height: 28px;
            border-radius: 50%;
            border: 2px solid #ffffff;
            box-shadow: 0 2px 8px rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            color: white;
            font-weight: bold;
            backdrop-filter: blur(2px);
        ">📍</div>`,
        className: 'custom-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });
};

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [currentStyle, setCurrentStyle] = useState<keyof typeof mapStyles>("dark");
    const [map, setMap] = useState<L.Map | null>(null);
    const [userTariffs, setUserTariffs] = useState<number[]>([]);
    const [balance, setBalance] = useState<number>(1000);
    const [activeTariff, setActiveTariff] = useState<Tariff | null>(null);
    const [activeTab, setActiveTab] = useState<'tariffs' | 'my-maps'>('tariffs');

    useEffect(() => {
        if (status === "loading") return;
        if (!session?.user) {
            router.push("/login");
            return;
        }
        setLoading(false);
        
        // Загрузка купленных тарифов из localStorage
        const savedTariffs = localStorage.getItem(`user_tariffs_${(session.user as any).id}`);
        if (savedTariffs) {
            setUserTariffs(JSON.parse(savedTariffs));
        }
    }, [session, status, router]);

    const changeMapStyle = (style: keyof typeof mapStyles) => {
        setCurrentStyle(style);
        if (map) {
            const center = map.getCenter();
            const zoom = map.getZoom();
            setTimeout(() => {
                map.setView(center, zoom);
            }, 100);
        }
    };

    const buyTariff = (tariff: Tariff) => {
        if (balance < tariff.price) {
            alert(`Недостаточно баллов! Нужно ${tariff.price} баллов, у вас ${balance}`);
            return;
        }

        if (userTariffs.includes(tariff.id)) {
            alert('Вы уже приобрели этот тариф!');
            return;
        }

        if (confirm(`Купить "${tariff.name}" за ${tariff.price} баллов?`)) {
            const newBalance = balance - tariff.price;
            setBalance(newBalance);
            const newUserTariffs = [...userTariffs, tariff.id];
            setUserTariffs(newUserTariffs);
            
            // Сохраняем в localStorage
            localStorage.setItem(`user_tariffs_${(session?.user as any)?.id}`, JSON.stringify(newUserTariffs));
            localStorage.setItem(`user_balance_${(session?.user as any)?.id}`, newBalance.toString());
            
            alert('Тариф успешно куплен!');
        }
    };

    const openMap = (tariff: Tariff) => {
        setActiveTariff(tariff);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-600 mx-auto"></div>
                    <p className="mt-4 text-zinc-500">Загрузка...</p>
                </div>
            </div>
        );
    }

    const currentMapStyle = mapStyles[currentStyle];
    const activeMapData = activeTariff?.mapData || defaultMapData;

    return (
        <div className="min-h-screen bg-black">
            {/* Header */}
            <div className="border-b border-zinc-800 bg-black/95 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                                Геоинформационная система
                            </h1>
                            <p className="text-zinc-500 text-sm mt-1">
                                Привет, <span className="text-zinc-300">{(session?.user as any)?.login || session?.user?.name}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-zinc-900 rounded-full px-5 py-2 border border-zinc-800">
                                <span className="text-xs text-zinc-500">Баланс</span>
                                <span className="ml-2 text-lg font-semibold text-green-400">{balance} баллов</span>
                            </div>
                            <button
                                onClick={() => router.push('/api/auth/signout')}
                                className="px-5 py-2 text-sm text-zinc-400 hover:text-white transition-colors border border-zinc-700 rounded-full hover:bg-zinc-800/50"
                            >
                                Выйти
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setActiveTab('tariffs')}
                        className={`px-6 py-2.5 rounded-full font-medium transition-all ${
                            activeTab === 'tariffs'
                                ? 'bg-white text-black shadow-lg'
                                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                        }`}
                    >
                        📦 Доступные тарифы
                    </button>
                    <button
                        onClick={() => setActiveTab('my-maps')}
                        className={`px-6 py-2.5 rounded-full font-medium transition-all ${
                            activeTab === 'my-maps'
                                ? 'bg-white text-black shadow-lg'
                                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                        }`}
                    >
                        🗺️ Мои карты
                    </button>
                </div>

                {/* Тарифы */}
                {activeTab === 'tariffs' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {availableTariffs.map((tariff) => {
                            const isPurchased = userTariffs.includes(tariff.id);
                            const canBuy = balance >= tariff.price && !isPurchased;
                            
                            return (
                                <div key={tariff.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden hover:border-zinc-700 transition-all">
                                    <img
                                        src={tariff.image}
                                        alt={tariff.name}
                                        className="w-full h-48 object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Map';
                                        }}
                                    />
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold text-white mb-2">{tariff.name}</h3>
                                        <p className="text-zinc-400 mb-4">{tariff.description}</p>
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-2xl font-bold text-green-400">{tariff.price} баллов</span>
                                            <span className="text-xs text-zinc-500">
                                                {tariff.mapData.markers.length} объектов
                                            </span>
                                        </div>
                                        {isPurchased ? (
                                            <button
                                                onClick={() => openMap(tariff)}
                                                className="w-full px-4 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition"
                                            >
                                                🗺️ Открыть карту
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => buyTariff(tariff)}
                                                disabled={!canBuy}
                                                className={`w-full px-4 py-2 rounded-full transition ${
                                                    canBuy
                                                        ? 'bg-white text-black hover:bg-zinc-200'
                                                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                                }`}
                                            >
                                                {canBuy ? 'Купить тариф' : 'Недостаточно баллов'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Мои карты */}
                {activeTab === 'my-maps' && (
                    <>
                        {userTariffs.length === 0 ? (
                            <div className="text-center py-12 bg-zinc-900 rounded-2xl border border-zinc-800">
                                <p className="text-zinc-400 mb-4">У вас пока нет купленных карт</p>
                                <button
                                    onClick={() => setActiveTab('tariffs')}
                                    className="text-zinc-300 hover:text-white underline"
                                >
                                    Перейти к покупке карт →
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {availableTariffs
                                    .filter(t => userTariffs.includes(t.id))
                                    .map((tariff) => (
                                        <div key={tariff.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden hover:border-zinc-700 transition-all">
                                            <img
                                                src={tariff.image}
                                                alt={tariff.name}
                                                className="w-full h-48 object-cover"
                                            />
                                            <div className="p-6">
                                                <h3 className="text-xl font-bold text-white mb-2">{tariff.name}</h3>
                                                <p className="text-zinc-400 mb-4">{tariff.description}</p>
                                                <button
                                                    onClick={() => openMap(tariff)}
                                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition"
                                                >
                                                    🗺️ Открыть карту
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </>
                )}

                {/* Карта */}
                <div className="mt-8 bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl">
                    <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-white">
                                    {activeTariff ? activeTariff.name : "Обзорная карта"}
                                </h2>
                                <p className="text-zinc-500 text-sm mt-0.5">
                                    Стиль: <span className="text-zinc-300 font-medium">{currentMapStyle.name}</span>
                                </p>
                            </div>
                            {activeTariff && (
                                <button
                                    onClick={() => setActiveTariff(null)}
                                    className="px-4 py-1.5 text-sm text-zinc-400 hover:text-white transition-colors border border-zinc-700 rounded-full hover:bg-zinc-800"
                                >
                                    Закрыть карту
                                </button>
                            )}
                            <div className="flex gap-2 flex-wrap">
                                {Object.entries(mapStyles).map(([key, style]) => (
                                    <button
                                        key={key}
                                        onClick={() => changeMapStyle(key as keyof typeof mapStyles)}
                                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                                            currentStyle === key
                                                ? 'bg-white text-black shadow-lg'
                                                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                                        }`}
                                    >
                                        {style.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ height: '550px', width: '100%' }}>
                        <MapContainer
                            key={currentStyle}
                            center={activeMapData.center}
                            zoom={activeMapData.zoom}
                            style={{ height: '100%', width: '100%' }}
                            zoomControl={true}
                            ref={setMap}
                        >
                            <TileLayer
                                url={currentMapStyle.url}
                                attribution={currentMapStyle.attribution}
                            />
                            {activeMapData.markers.map((marker, idx) => (
                                <Marker 
                                    key={idx} 
                                    position={[marker.lat, marker.lng]}
                                    icon={getMarkerIcon(marker.category)}
                                >
                                    <Popup>
                                        <div className="min-w-[260px] bg-white rounded-lg">
                                            <div className="mb-2">
                                                <div className="text-xs text-blue-600 font-semibold mb-1 uppercase tracking-wide">
                                                    {marker.category}
                                                </div>
                                                <h3 className="font-bold text-lg text-gray-900">{marker.title}</h3>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3 leading-relaxed">{marker.description}</p>
                                            <div className="pt-2 border-t text-xs text-gray-400 font-mono">
                                                📍 {marker.lat.toFixed(4)}°, {marker.lng.toFixed(4)}°
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                </div>

                {/* Информационная панель */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                        <div className="flex items-center gap-3">
                            <div className="text-2xl text-zinc-400">🗺️</div>
                            <div>
                                <div className="text-xs text-zinc-500 uppercase tracking-wide">Всего тарифов</div>
                                <div className="text-2xl font-semibold text-white">{availableTariffs.length}</div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                        <div className="flex items-center gap-3">
                            <div className="text-2xl text-zinc-400">⭐</div>
                            <div>
                                <div className="text-xs text-zinc-500 uppercase tracking-wide">Куплено карт</div>
                                <div className="text-2xl font-semibold text-white">{userTariffs.length}</div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                        <div className="flex items-center gap-3">
                            <div className="text-2xl text-zinc-400">💰</div>
                            <div>
                                <div className="text-xs text-zinc-500 uppercase tracking-wide">Баллов на счету</div>
                                <div className="text-2xl font-semibold text-green-400">{balance}</div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                        <div className="flex items-center gap-3">
                            <div className="text-2xl text-zinc-400">🎨</div>
                            <div>
                                <div className="text-xs text-zinc-500 uppercase tracking-wide">Стилей карты</div>
                                <div className="text-2xl font-semibold text-white">{Object.keys(mapStyles).length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-zinc-800 text-center">
                    <p className="text-xs text-zinc-600">
                        © 2026 Геоинформационная система.
                    </p>
                </div>
            </div>
        </div>
    );
}