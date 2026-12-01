import React, { useState } from 'react';
import {
  FileText,
  Star,
  Calendar,
  Car,
} from 'lucide-react';
import { Booking } from '../../types';
import { useParking } from '../../context/ParkingContext';
import { BookingReceiptModal } from '../common/BookingReceiptModal';

export const ParkingHistoryView: React.FC = () => {
  const { bookings, rateBooking, t } = useParking();
  const [selectedReceipt, setSelectedReceipt] = useState<Booking | null>(null);
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null);
  const [starCount, setStarCount] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const handleRateSubmit = () => {
    if (!ratingBooking) return;
    rateBooking(ratingBooking.id, starCount, reviewText);
    setRatingBooking(null);
    setReviewText('');
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[18px] sm:text-[20px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
            {t.history}
          </h3>
          <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
            Past parking sessions and receipts
          </p>
        </div>
        <span className="text-[12px] font-medium px-2.5 py-1 rounded-[8px] bg-[#F5F8FA] dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8] border border-[#DDE5EC] dark:border-[#334155]">
          {bookings.length} passes
        </span>
      </div>

      {/* Bookings List */}
      <div className="space-y-3">
        {bookings.map((booking) => {
          const isActive = booking.status === 'active';

          return (
            <div
              key={booking.id}
              className="p-4 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={`text-[11px] font-medium uppercase px-2 py-0.5 rounded-[6px] ${
                        isActive
                          ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] border border-[#0E9F8E]/25'
                          : 'bg-[#F5F8FA] text-[#5B6B7C] dark:bg-[#0F172A] dark:text-[#94A3B8]'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-[12px] font-mono text-[#5B6B7C] dark:text-[#94A3B8]">
                      #{booking.id}
                    </span>
                  </div>
                  <h4 className="text-[15px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                    {booking.locationName}
                  </h4>
                  <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] line-clamp-1">
                    {booking.locationAddress}
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-medium text-[16px] text-[#0B1F3A] dark:text-[#F1F5F9] block">
                    ₹{booking.totalAmount}
                  </span>
                  <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] uppercase font-mono">
                    {booking.paymentMethod}
                  </span>
                </div>
              </div>

              {/* Slot & Vehicle Info */}
              <div className="flex items-center justify-between p-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] text-[12px] border border-[#DDE5EC] dark:border-[#334155]">
                <div className="flex items-center gap-2">
                  <Car className="w-3.5 h-3.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
                  <span className="font-mono font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                    {booking.vehiclePlate}
                  </span>
                </div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8]">
                  Slot <span className="text-[#0E9F8E] dark:text-[#14B8A6] font-medium">{booking.slotNumber}</span>
                </div>
              </div>

              {/* Date & Actions */}
              <div className="flex items-center justify-between pt-1 text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] border-t border-[#DDE5EC] dark:border-[#334155]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#5B6B7C]" />
                  <span>{new Date(booking.startTime).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-2">
                  {booking.rating ? (
                    <div className="flex items-center gap-1 text-[#F5A524] font-medium text-[12px]">
                      <Star className="w-3.5 h-3.5 fill-[#F5A524]" />
                      <span>{booking.rating}/5</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setRatingBooking(booking);
                        setStarCount(5);
                      }}
                      className="text-[12px] font-medium text-[#0E9F8E] dark:text-[#14B8A6] hover:underline"
                    >
                      Rate
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedReceipt(booking)}
                    className="min-h-[36px] flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E] text-[12px] font-medium transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
                    <span>Receipt</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Review Modal */}
      {ratingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="w-full max-w-sm bg-white dark:bg-[#1E293B] rounded-[20px] p-6 shadow-sm border border-[#DDE5EC] dark:border-[#334155] space-y-4">
            <h4 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
              Rate Parking Experience
            </h4>
            <p className="text-[13px] text-[#5B6B7C] dark:text-[#94A3B8]">
              {ratingBooking.locationName} · Slot {ratingBooking.slotNumber}
            </p>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStarCount(s)}
                  className="p-1"
                >
                  <Star
                    className={`w-7 h-7 ${
                      s <= starCount
                        ? 'fill-[#F5A524] text-[#F5A524]'
                        : 'text-[#DDE5EC] dark:text-[#334155]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Leave feedback on slot cleanliness, security, barrier entry..."
              className="w-full p-3 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[13px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#0E9F8E]"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRatingBooking(null)}
                className="flex-1 min-h-[44px] py-2 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] text-[13px] font-medium text-[#5B6B7C] dark:text-[#94A3B8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRateSubmit}
                className="flex-1 min-h-[44px] py-2 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[13px] font-medium shadow-sm"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Receipt Modal */}
      <BookingReceiptModal
        booking={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
