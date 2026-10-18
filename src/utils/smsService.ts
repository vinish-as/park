export interface SendSMSParams {
  to: string;
  message: string;
}

export interface SendSMSResponse {
  success: boolean;
  sid?: string;
  status?: string;
  to?: string;
  error?: string;
}

export interface ScheduleAlertParams {
  bookingId: string;
  to: string;
  slotNumber: string;
  locationName?: string;
  endTime: string | number;
  sendConfirmation?: boolean;
}

export interface BookingSMSPayload {
  bookingDetails: {
    id: string;
    serviceName: string;
    date: string;
    slotNumber?: string;
    locationName?: string;
    endTime?: string;
    [key: string]: any;
  };
  userPhone: string;
  userName: string;
}

/**
 * Sends an SMS directly to the recipient phone number via Twilio Express Gateway.
 */
export async function sendTwilioSMS(params: SendSMSParams): Promise<SendSMSResponse> {
  const payload = {
    to: params.to.trim(),
    message: params.message.trim(),
  };

  const endpoints = ['/api/send-sms', 'http://localhost:5001/api/send-sms'];
  let lastError = 'Unable to connect to SMS Gateway';

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (response.ok && data.success) {
        return {
          success: true,
          sid: data.sid,
          status: data.status,
          to: data.to,
        };
      } else {
        return {
          success: false,
          error: data.error || `Server responded with status ${response.status}`,
        };
      }
    } catch (err: any) {
      lastError = err.message || 'Network request failed';
    }
  }

  return {
    success: false,
    error: `${lastError}. Ensure the backend server is running on port 5001 (npm run server).`,
  };
}

/**
 * Dispatches an automated SMS confirmation message upon completing a booking via /api/bookings.
 * Format: "Hi [userName], your booking for [bookingDetails.serviceName] on [bookingDetails.date] is confirmed! Reference ID: [bookingDetails.id]."
 */
export async function sendBookingConfirmationSMS(payload: BookingSMSPayload): Promise<{
  success: boolean;
  sid?: string;
  message?: string;
  error?: string;
}> {
  const endpoints = ['/api/bookings', 'http://localhost:5001/api/bookings'];
  let lastError = 'Unable to connect to booking SMS gateway';

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (response.ok && data.success) {
        return {
          success: true,
          sid: data.sid,
          message: data.message || 'Booking Confirmed! SMS sent to your registered phone number.',
        };
      } else {
        return {
          success: false,
          error: data.error || `Server returned error status ${response.status}`,
        };
      }
    } catch (err: any) {
      lastError = err.message || 'Network request failed';
    }
  }

  return {
    success: false,
    error: lastError,
  };
}

/**
 * Automatically schedules a 5-minute expiry SMS alert on the backend server for a parking booking,
 * and sends an immediate booking confirmation SMS directly to the user's phone number.
 */
export async function scheduleBookingAlert(params: ScheduleAlertParams): Promise<{
  success: boolean;
  scheduledInSeconds?: number;
  confirmationSid?: string;
  targetPhone?: string;
  error?: string;
}> {
  const endpoints = ['/api/schedule-booking-alert', 'http://localhost:5001/api/schedule-booking-alert'];
  let lastError = 'Unable to connect to backend scheduler';

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      const text = await response.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (response.ok && data.success) {
        return {
          success: true,
          scheduledInSeconds: data.scheduledInSeconds,
          confirmationSid: data.confirmationSid,
          targetPhone: data.targetPhone,
        };
      } else {
        return {
          success: false,
          error: data.error || `Status ${response.status}`,
        };
      }
    } catch (err: any) {
      lastError = err.message;
    }
  }

  return {
    success: false,
    error: lastError,
  };
}

/**
 * Cancel a scheduled alert if booking is completed or cancelled
 */
export async function cancelScheduledAlert(bookingId: string) {
  try {
    await fetch('/api/cancel-scheduled-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId }),
    });
  } catch {
    // Ignore error
  }
}

/**
 * Check backend status and Twilio configuration
 */
export async function checkServerStatus(): Promise<{
  online: boolean;
  twilioConfigured?: boolean;
  twilioPhoneNumber?: string | null;
  error?: string;
}> {
  try {
    const res = await fetch('/api/status', { method: 'GET' });
    if (res.ok) {
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      return {
        online: true,
        twilioConfigured: data.twilioConfigured,
        twilioPhoneNumber: data.twilioPhoneNumber,
      };
    }
    return { online: false, error: `Status ${res.status}` };
  } catch (err: any) {
    return { online: false, error: err.message };
  }
}

