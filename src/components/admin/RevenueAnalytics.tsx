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
    <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-base text-[#12213A] dark:text-white">
            Booking & Revenue Performance Analytics
          </h3>
          <p className="text-xs text-slate-500">
            Real-time financial yield, occupancy peaks, and CSV audits.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-[#12213A] dark:bg-[#2E9CCA] text-white text-xs font-semibold hover:bg-[#1D4E8F] flex items-center gap-1.5 shadow-sm transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* 7-Day Revenue Trend Chart */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#2E9CCA]" />
            <span className="text-xs font-bold text-[#12213A] dark:text-white">
              7-Day Revenue Trend (₹)
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-[#2FAE7B]">
            Weekly Total: ₹47,080
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-40 pt-4 pb-1">
          {revenueTrend.map((item) => {
            const heightPercent = (item.revenue / maxRevenue) * 100;
            const isWeekend = item.day === 'Sat' || item.day === 'Sun';

            return (
              <div key={item.day} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  ₹{item.revenue}
                </span>
                <div
                  className={`w-full max-w-[32px] rounded-t-lg transition-all duration-300 ${
                    isWeekend
                      ? 'bg-gradient-to-t from-[#1D4E8F] to-[#2E9CCA]'
                      : 'bg-gradient-to-t from-[#12213A] to-[#1D4E8F] dark:from-[#1E2D48] dark:to-[#2E9CCA]'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hourly Heatmap & Occupancy Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 block mb-1">Morning Commute Rush</span>
          <div className="font-mono font-bold text-lg text-[#12213A] dark:text-white">
            08:30 AM – 11:00 AM
          </div>
          <div className="text-[11px] text-[#2FAE7B] font-semibold mt-1">88% Avg Occupancy</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 block mb-1">Evening Leisure & Mall Rush</span>
          <div className="font-mono font-bold text-lg text-[#12213A] dark:text-white">
            06:00 PM – 09:30 PM
          </div>
          <div className="text-[11px] text-[#E8A33D] font-semibold mt-1">96% Peak Surge Triggered</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 block mb-1">Avg Vehicle Dwell Time</span>
          <div className="font-mono font-bold text-lg text-[#12213A] dark:text-white">
            2.4 Hours
          </div>
          <div className="text-[11px] text-[#2E9CCA] font-semibold mt-1">₹114 Avg Ticket Size</div>
        </div>
      </div>
    </div>
  );
};
