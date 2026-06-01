import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tariffsData = [
    {
        name: "Карта Москвы",
        description: "Подробная карта Москвы с основными достопримечательностями",
        price: 500,
        image: "278217892198.png",
        mapData: JSON.stringify({
            center: [55.751244, 37.618423],
            zoom: 11,
            markers: [
                { lat: 55.751244, lng: 37.618423, title: "Красная площадь", description: "Главная площадь Москвы", category: "Достопримечательность" },
                { lat: 55.755826, lng: 37.6173, title: "Московский Кремль", description: "Древняя крепость", category: "Историческое место" },
                { lat: 55.747318, lng: 37.608874, title: "Москва-Сити", description: "Деловой центр", category: "Бизнес-центр" }
            ]
        })
    },
    {
        name: "Карта Санкт-Петербурга",
        description: "Карта Санкт-Петербурга с культурными объектами",
        price: 500,
        image: "229927892198.png",
        mapData: JSON.stringify({
            center: [59.93428, 30.335099],
            zoom: 11,
            markers: [
                { lat: 59.93428, lng: 30.335099, title: "Эрмитаж", description: "Государственный Эрмитаж", category: "Музей" },
                { lat: 59.939095, lng: 30.315868, title: "Петропавловская крепость", description: "Историческая крепость", category: "Историческое место" },
                { lat: 59.937232, lng: 30.327682, title: "Медный всадник", description: "Памятник Петру I", category: "Достопримечательность" }
            ]
        })
    },
    {
        name: "Премиум карта России",
        description: "Детальная карта всех регионов России",
        price: 1500,
        image: "2782929292198.png",
        mapData: JSON.stringify({
            center: [61.52401, 105.318756],
            zoom: 4,
            markers: [
                { lat: 55.751244, lng: 37.618423, title: "Москва", description: "Столица России", category: "Город" },
                { lat: 59.93428, lng: 30.335099, title: "Санкт-Петербург", description: "Северная столица", category: "Город" },
                { lat: 56.838926, lng: 60.605702, title: "Екатеринбург", description: "Столица Урала", category: "Город" }
            ]
        })
    }
];

async function main() {
    console.log('Start seeding...');
    
    for (const tariff of tariffsData) {
        const result = await prisma.tariff.upsert({
            where: { id: tariffsData.findIndex(t => t.name === tariff.name) + 1 },
            update: {},
            create: tariff
        });
        console.log(`Created tariff with id: ${result.id}`);
    }
    
    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });