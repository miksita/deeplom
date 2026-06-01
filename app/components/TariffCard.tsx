'use client';

import { useState } from 'react';

interface Tariff {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
}

interface TariffCardProps {
  tariff: Tariff;
  onBuy: (tariffId: number) => Promise<void>;
}

export default function TariffCard({ tariff, onBuy }: TariffCardProps) {
  const [loading, setLoading] = useState(false);

  const handleBuy = async () => {
    setLoading(true);
    try {
      await onBuy(tariff.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all flex flex-col">
      <img
        src={tariff.image}
        alt={tariff.name}
        className="w-full h-48 object-cover rounded-lg mb-4"
      />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{tariff.name}</h3>
      <p className="text-gray-600 mb-4 flex-grow">{tariff.description}</p>
      <div className="flex items-center justify-between mt-auto">
        <span className="text-2xl font-bold text-gray-900">{tariff.price} баллов</span>
        <button
          onClick={handleBuy}
          disabled={loading}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Покупка...' : 'Купить'}
        </button>
      </div>
    </div>
  );
}