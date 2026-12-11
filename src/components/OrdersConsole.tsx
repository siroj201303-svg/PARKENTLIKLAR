import React, {useState} from 'react';
import type {OrderItem, OrderStatus} from '../types';
import {formatShortTime, formatSom} from '../utils/formatters';

interface OrdersConsoleProps {
  orders: OrderItem[];
  onRefresh: () => Promise<void>;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  yangi: 'Yangi',
  jarayonda: 'Jarayonda',
  yetkazildi: 'Yetkazildi',
  bekor: 'Bekor qilindi',
};

const TYPE_LABELS: Record<OrderItem['type'], string> = {
  taom: 'Taom yetkazish',
  taksi: 'Taksi',
  dokon: 'Do‘kon',
};

export const OrdersConsole: React.FC<OrdersConsoleProps> = ({orders, onRefresh}) => {
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status}),
      });
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = orders.filter((o) => (filter === 'all' ? true : o.status === filter));

  const totalRevenue = orders
    .filter((o) => o.status !== 'bekor')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900">
            Buyurtmalar va Murojaatlar
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Bot yoki Ilova orqali yuborilgan barcha taom, taksi va do‘kon buyurtmalari.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <div>
            <p className="text-stone-500">Jami buyurtmalar</p>
            <p className="font-mono text-base font-bold text-stone-900 tabular-nums">
              {orders.length} ta
            </p>
          </div>
          <div className="h-8 w-px bg-stone-200" />
          <div>
            <p className="text-stone-500">Umumiy summa</p>
            <p className="font-mono text-base font-bold text-stone-900 tabular-nums">
              {formatSom(totalRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg overflow-x-auto">
        {(['all', 'yangi', 'jarayonda', 'yetkazildi', 'bekor'] as const).map((st) => {
          const active = filter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {st === 'all' ? 'Barchasi' : STATUS_LABELS[st]}
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Xizmat</th>
                <th className="py-3 px-4">Buyurtma tafsiloti</th>
                <th className="py-3 px-4">Mijoz va manzil</th>
                <th className="py-3 px-4 text-right">Summa</th>
                <th className="py-3 px-4">Vaqt</th>
                <th className="py-3 px-4">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-500">
                    Tanlangan holat bo‘yicha buyurtmalar mavjud emas.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const statusTone =
                    order.status === 'yetkazildi'
                      ? 'text-emerald-700'
                      : order.status === 'jarayonda'
                      ? 'text-amber-700'
                      : order.status === 'bekor'
                      ? 'text-red-700'
                      : 'text-emerald-800';

                  return (
                    <tr key={order.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="py-3 px-4 text-stone-600 whitespace-nowrap">
                        {TYPE_LABELS[order.type]}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-900">{order.title}</td>
                      <td className="py-3 px-4 text-stone-600">
                        <p className="text-stone-900 font-medium">{order.customerName}</p>
                        <p className="text-[11px] text-stone-500">
                          {order.phone} · {order.address}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-stone-900 whitespace-nowrap">
                        {formatSom(order.totalPrice)}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-stone-500 whitespace-nowrap">
                        {formatShortTime(order.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Buyurtma ${order.id} holati`}
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className={`px-2.5 py-1.5 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600 ${statusTone}`}
                        >
                          <option value="yangi">Yangi</option>
                          <option value="jarayonda">Jarayonda</option>
                          <option value="yetkazildi">Yetkazildi</option>
                          <option value="bekor">Bekor qilindi</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
