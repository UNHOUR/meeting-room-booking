import { Resend } from "resend";
import type { Booking } from "./bookings";
import { formatTimeRange } from "./time";
import { getFromEmail } from "./config";

function formatDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function buildConfirmationHtml(booking: Booking): string {
  const timeRange = formatTimeRange(booking.startMinutes, booking.endMinutes);

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin-bottom: 8px;">Meeting room booked</h2>
      <p>Hi ${booking.name}, your booking is confirmed.</p>
      <table style="margin: 20px 0; border-collapse: collapse;">
        <tr><td style="padding: 6px 16px 6px 0; color: #6b7280;">Room</td><td><strong>${booking.roomName}</strong></td></tr>
        <tr><td style="padding: 6px 16px 6px 0; color: #6b7280;">Date</td><td><strong>${formatDate(booking.date)}</strong></td></tr>
        <tr><td style="padding: 6px 16px 6px 0; color: #6b7280;">Time</td><td><strong>${timeRange}</strong></td></tr>
      </table>
      <p style="color: #6b7280; font-size: 14px;">If you need to cancel, contact your site administrator.</p>
    </div>
  `;
}

export async function sendBookingConfirmation(
  booking: Booking,
): Promise<{ sent: boolean; message: string }> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log("[email] RESEND_API_KEY not set. Confirmation logged instead:");
    console.log({
      to: booking.email,
      room: booking.roomName,
      date: booking.date,
      time: formatTimeRange(booking.startMinutes, booking.endMinutes),
    });
    return {
      sent: false,
      message: "Booking saved. Email is not configured yet.",
    };
  }

  const resend = new Resend(apiKey);
  const timeRange = formatTimeRange(booking.startMinutes, booking.endMinutes);

  await resend.emails.send({
    from: getFromEmail(),
    to: booking.email,
    subject: `Confirmed: ${booking.roomName} on ${formatDate(booking.date)}`,
    html: buildConfirmationHtml(booking),
    text: `Your booking for ${booking.roomName} on ${formatDate(booking.date)} at ${timeRange} is confirmed.`,
  });

  return { sent: true, message: "Confirmation email sent." };
}
