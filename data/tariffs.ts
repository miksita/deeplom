export interface Tariff {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
    mapData: {
        center: [number, number];
        zoom: number;
        markers: Array<{
            lat: number;
            lng: number;
            title: string;
            description: string;
            category: string;
        }>;
    };
}

// Доступные тарифы (карты)
export const availableTariffs: Tariff[] = [
    {
        id: 1,
        name: "Карта Москвы",
        description: "Подробная карта Москвы с основными достопримечательностями",
        price: 500,
        image: "/1.png",
        mapData: {
            center: [55.751244, 37.618423],
            zoom: 11,
            markers: [
                { lat: 55.751244, lng: 37.618423, title: "Красная площадь", description: "Главная площадь Москвы", category: "Достопримечательность" },
                { lat: 55.755826, lng: 37.6173, title: "Московский Кремль", description: "Древняя крепость", category: "Историческое место" },
                { lat: 55.747318, lng: 37.608874, title: "Москва-Сити", description: "Деловой центр", category: "Бизнес-центр" }
            ]
        }
    },
    {
        id: 2,
        name: "Карта Санкт-Петербурга",
        description: "Карта Санкт-Петербурга с культурными объектами",
        price: 500,
        image: "/2.png",
        mapData: {
            center: [59.93428, 30.335099],
            zoom: 11,
            markers: [
                { lat: 59.93428, lng: 30.335099, title: "Эрмитаж", description: "Государственный Эрмитаж", category: "Музей" },
                { lat: 59.939095, lng: 30.315868, title: "Петропавловская крепость", description: "Историческая крепость", category: "Историческое место" },
                { lat: 59.937232, lng: 30.327682, title: "Медный всадник", description: "Памятник Петру I", category: "Достопримечательность" }
            ]
        }
    },
    {
        id: 3,
        name: "Премиум карта России",
        description: "Детальная карта всех регионов России",
        price: 1500,
        image: "/3.png",
        mapData: {
            center: [61.52401, 105.318756],
            zoom: 4,
            markers: [
                { lat: 55.751244, lng: 37.618423, title: "Москва", description: "Столица России", category: "Город" },
                { lat: 59.93428, lng: 30.335099, title: "Санкт-Петербург", description: "Северная столица", category: "Город" },
                { lat: 56.838926, lng: 60.605702, title: "Екатеринбург", description: "Столица Урала", category: "Город" }
            ]
        }
    }
];