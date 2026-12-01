import React from 'react';
import { useParking } from '../../context/ParkingContext';
import { Download, TrendingUp, DollarSign, Calendar, Clock, BarChart3 } from 'lucide-react';

export const RevenueAnalytics: React.FC = () => {
  const { bookings, activeLocation } = useParking();

  // 7-day revenue trend data
  const revenueTrend = [
    { day: 'Mon', revenue: 4850, occupancy: 72 },
    { day: 'Tue', revenue: 5210, occupancy: 78 },
    { day: 'Wed', revenue: 4920, occupancy: 75 },
    { day: 'Thu', revenue: 6140, occupancy: 84 },
    { day: 'Fri', revenue: 7890, occupancy: 92 },
    { day: 'Sat', revenue: 9450, occupancy: 98 },
    { day: 'Sun', revenue: 8620, occupancy: 94 },
  ];

  const maxRevenue = Math.max(...revenueTrend.map((d) => d.revenue));

  // Export CSV Report
  const handleExportCSV = () => {
    const headers = [
      'Booking ID',
      'Location',
      'Slot',
      'Vehicle Plate',
      'Duration (Hours)',
      'Base Fee (INR)',
      'Tax (INR)',
      'Total Amount (INR)',
      'Payment Method',
      'Status',
      'Timestamp',
    ];

    const rows = bookings.map((b) => [
      b.id,
      `"${b.locationName}"`,
      b.slotNumber,
      b.vehiclePlate,
      b.durationHours,
      b.baseAmount,
      b.taxAmount,
      b.totalAmount,
      b.paymentMethod,
      b.status,
      b.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `visionpark_revenue_${activeLocation.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#1E293B] rounded-[16px] p-4 border border-[#334155] shadow-sm space-y-4 text-[#F1F5F9]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[15px] text-[#F1F5F9] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#F5A524]" />
            <span>Revenue & Yield Analytics</span>
          </h3>
          <p className="text-[11px] text-[#94A3B8]">
            Financial performance & peak utilization
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-2.5 py-1.5 rounded-[9px] bg-[#F5A524] text-[#1A1203] text-xs font-semibold hover:bg-[#D97706] flex items-center gap-1 shadow-sm transition-all shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* 7-Day Revenue Trend Chart */}
      <div className="p-3.5 rounded-[12px] bg-[#0F172A] border border-[#334155]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-semibold text-[#F1F5F9]">
            7-Day Revenue Curve (₹)
          </span>
          <span className="text-[11px] font-mono font-bold text-[#22C55E]">
            Total: ₹47,080
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-7 gap-1.5 items-end h-32 pt-2">
          {revenueTrend.map((item) => {
            const heightPercent = (item.revenue / maxRevenue) * 100;
            const isPeak = item.day === 'Sat' || item.day === 'Sun';

            return (
              <div key={item.day} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className={`w-full max-w-[26px] rounded-t-[4px] transition-all duration-300 ${
                    isPeak ? 'bg-[#F5A524]' : 'bg-[#22C55E]'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[10px] font-mono text-[#94A3B8]">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats Cards (Single Column or 2-Col for Mobile) */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155]">
          <span className="text-[10.5px] text-[#94A3B8] block">Morning Rush</span>
          <div className="font-mono font-bold text-sm text-[#F1F5F9] mt-0.5">
            08:30 - 11:00 AM
          </div>
          <div className="text-[10px] text-[#22C55E] font-medium mt-0.5">88% Avg Peak</div>
        </div>

        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155]">
          <span className="text-[10.5px] text-[#94A3B8] block">Evening Rush</span>
          <div className="font-mono font-bold text-sm text-[#F1F5F9] mt-0.5">
            06:00 - 09:30 PM
          </div>
          <div className="text-[10px] text-[#F5A524] font-medium mt-0.5">96% Surge Active</div>
        </div>

        <div className="col-span-2 p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] flex items-center justify-between">
          <div>
            <span className="text-[10.5px] text-[#94A3B8] block">Avg Dwell Time</span>
            <div className="font-mono font-bold text-sm text-[#F1F5F9] mt-0.5">
              2.4 Hours / Session
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10.5px] text-[#94A3B8] block">Avg Ticket</span>
            <div className="font-mono font-bold text-sm text-[#22C55E] mt-0.5">
              ₹114 / Car
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
