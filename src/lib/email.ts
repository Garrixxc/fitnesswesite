import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.FROM_EMAIL || 'noreply@athletecult.com';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  // Disabling automated emails via Resend as per user request
  console.log('--- EMAIL SIMULATION ---');
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log('Content: [HTML Content Hidden]');
  console.log('------------------------');

  return { data: { id: 'simulated-id' } };
}

export function getRegistrationConfirmationHtml(eventTitle: string, userName: string, date: string, location: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h1 style="color: #FF5733;">Registration Confirmed!</h1>
      <p>Hi ${userName},</p>
      <p>You're all set! Your registration for <strong>${eventTitle}</strong> has been successfully confirmed.</p>
      
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Event Details</h3>
        <p><strong>Event:</strong> ${eventTitle}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Location:</strong> ${location}</p>
      </div>

      <p>You can view your registration details and other upcoming events in your <a href="https://athletecult.com/profile">AthleteCult Profile</a>.</p>
      
      <p>See you at the event!</p>
      
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #666;">
        This is an automated email from AthleteCult. If you didn't register for this event, please contact us.
      </p>
    </div>
  `;
}

export function getRegistrationCancelledHtml(eventTitle: string, userName: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h1 style="color: #666;">Registration Cancelled</h1>
      <p>Hi ${userName},</p>
      <p>This email is to confirm that your registration for <strong>${eventTitle}</strong> has been cancelled.</p>
      
      <p>If you have any questions about this cancellation, please reply to this email or contact the event organizer.</p>

      <p>You can browse other upcoming events on the <a href="https://athletecult.com/events">AthleteCult Events</a> page.</p>
      
      <p>Best regards,<br />The AthleteCult Team</p>
      
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #666;">
        This is an automated email from AthleteCult.
      </p>
    </div>
  `;
}


export function getUpiPaymentRejectedHtml(eventTitle: string, userName: string, reason: string, eventUrl: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h1 style="color: #b45309;">We couldn't verify your payment</h1>
      <p>Hi ${userName},</p>
      <p>We couldn't match your UPI payment for <strong>${eventTitle}</strong>.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please check the transaction ID in your UPI app and resubmit it on the <a href="${eventUrl}">event page</a>, or reply to this email if you have already paid.</p>
      <p>— The AthleteCult Team</p>
    </div>
  `;
}
