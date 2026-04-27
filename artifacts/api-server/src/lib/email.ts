import { logger } from "./logger";

export interface BookingEmailPayload {
  to: string;
  guestName: string;
  propertyName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  bookingId: number;
}

/**
 * Sends a booking confirmation. If SMTP env vars (SMTP_HOST, SMTP_USER,
 * SMTP_PASS, SMTP_FROM) are configured, sends via Nodemailer. Otherwise
 * logs the email content so the booking flow still completes.
 */
export async function sendBookingConfirmationEmail(
  payload: BookingEmailPayload,
): Promise<void> {
  const host = process.env["SMTP_HOST"];
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];
  const from = process.env["SMTP_FROM"] ?? user;

  const subject = `Your AuraFarm booking is confirmed — ${payload.propertyName}`;
  const text = [
    `Hello ${payload.guestName},`,
    "",
    `Your stay at ${payload.propertyName} (${payload.location}) is confirmed.`,
    `Booking #${payload.bookingId}`,
    `Check-in: ${payload.checkIn}`,
    `Check-out: ${payload.checkOut}`,
    `Guests: ${payload.guests}`,
    `Total: ₹${payload.totalPrice.toLocaleString("en-IN")}`,
    "",
    "We can't wait to host you.",
    "— AuraFarm",
  ].join("\n");

  if (!host || !user || !pass) {
    logger.info(
      { to: payload.to, subject, bookingId: payload.bookingId },
      "SMTP not configured — booking email logged only",
    );
    return;
  }

  try {
    const nodemailer = await import("nodemailer").catch(() => null);
    if (!nodemailer) {
      logger.warn(
        { bookingId: payload.bookingId },
        "nodemailer not installed — booking email skipped",
      );
      return;
    }
    const transporter = nodemailer.default.createTransport({
      host,
      port: Number(process.env["SMTP_PORT"] ?? 587),
      secure: process.env["SMTP_SECURE"] === "true",
      auth: { user, pass },
    });
    await transporter.sendMail({
      from,
      to: payload.to,
      subject,
      text,
    });
    logger.info(
      { to: payload.to, bookingId: payload.bookingId },
      "Booking confirmation email sent",
    );
  } catch (err) {
    logger.error(
      { err, bookingId: payload.bookingId },
      "Failed to send booking confirmation email",
    );
  }
}
