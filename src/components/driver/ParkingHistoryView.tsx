import React, { useState } from 'react';
import {
  FileText,
  Star,
  CheckCircle2,
  Calendar,
  Clock,
  Printer,
  Download,
  Car,
  ChevronRight,
  Shield,
  MessageSquare,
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white">
            {t.history}
          </h3>
          <p className="text-xs text-slate-500">Your past parking sessions and tax receipts</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#1E2D48] text-slate-600 dark:text-slate-300">
          {bookings.length} records
        </span>
      </div>

      {/* Bookings List */}
      <div className="space-y-3">
        {bookings.map((booking) => {
          const isCompleted = booking.status === 'completed';
          const isActive = booking.status === 'active';

          return (
            <div
              key={booking.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow transition-shadow space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-emerald-50 text-[#2FAE7B] border border-emerald-200 dark:bg-emerald-950/40'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-400">#{booking.id}</span>
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#12213A] dark:text-white">
                    {booking.locationName}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{booking.locationAddress}</p>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-base text-[#12213A] dark:text-white">
                    ₹{booking.totalAmount}
                  </span>
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    {booking.paymentMethod}
                  </span>
                </div>
              </div>

              {/* Slot & Vehicle Info */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-[#12213A] text-xs">
                <div className="flex items-center gap-2">
                  <Car className="w-3.5 h-3.5 text-[#2E9CCA]" />
                  <span className="font-mono font-semibold text-[#12213A] dark:text-white">
                    {booking.vehiclePlate}
                  </span>
                </div>
                <div className="font-semibold text-slate-600 dark:text-slate-300">
                  Slot <span className="text-[#1D4E8F] dark:text-[#2E9CCA]">{booking.slotNumber}</span> ({booking.floorName})
                </div>
              </div>

              {/* Date & Actions */}
              <div className="flex items-center justify-between pt-1 text-xs text-slate-500 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{new Date(booking.startTime).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-2">
                  {booking.rating ? (
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{booking.rating}/5</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setRatingBooking(booking);
                        setStarCount(5);
                      }}
                      className="text-xs font-semibold text-[#1D4E8F] dark:text-[#2E9CCA] hover:underline"
                    >
                      Rate & Review
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedReceipt(booking)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-[#1E2D48] hover:bg-[#2E9CCA]/20 text-[#12213A] dark:text-white hover:text-[#1D4E8F] dark:hover:text-[#2E9CCA] font-semibold text-xs transition-all border border-slate-200 dark:border-slate-700"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#2E9CCA]" />
                    <span>QR Receipt</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Official Tax Invoice & Contactless QR Pass Modal */}
      <BookingReceiptModal
        booking={selectedReceipt}
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />

      {/* 5-Star Rating Modal */}
      {ratingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-[#142036] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-700 text-center">
            <h4 className="font-display font-bold text-base text-[#12213A] dark:text-white mb-1">
              Rate Your Parking Experience
            </h4>
            <p className="text-xs text-slate-500 mb-4">{ratingBooking.locationName}</p>

            {/* Stars */}
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setStarCount(s)}
                  className="p-1 text-2xl transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-7 h-7 ${
                      s <= starCount ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Review Input */}
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="How was the slot detection and gate entry? (Optional)"
              rows={3}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-xs text-[#12213A] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#2E9CCA] mb-4 resize-none"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setRatingBooking(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleRateSubmit}
                className="flex-1 py-2.5 rounded-xl bg-[#2FAE7B] text-white text-xs font-semibold shadow-md hover:bg-[#279469]"
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
