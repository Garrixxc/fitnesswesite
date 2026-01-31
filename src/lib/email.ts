import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
    try {
        const { data, error } = await resend.emails.send({
            from: process.env.FROM_EMAIL || 'FitnessHub <noreply@yourdomain.com>',
            to,
            subject,
            html,
        });

        if (error) {
            console.error('Email send error:', error);
            throw new Error(error.message);
        }

        return data;
    } catch (error) {
        console.error('Failed to send email:', error);
        throw error;
    }
}

// Email Templates
export const emailTemplates = {
    registrationConfirmation: (data: {
        userName: string;
        eventTitle: string;
        eventDate: string;
        eventLocation: string;
        registrationType: string;
        amount: number;
        bibNumber?: string;
    }) => `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366F1 0%, #10B981 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .event-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e9ecef; }
          .detail-label { font-weight: bold; color: #6c757d; }
          .detail-value { color: #212529; }
          .bib-number { background: #6366F1; color: white; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; }
          .bib-number h2 { margin: 0; font-size: 48px; }
          .footer { text-align: center; padding: 20px; color: #6c757d; font-size: 14px; }
          .button { display: inline-block; background: #6366F1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Registration Confirmed!</h1>
          </div>
          <div class="content">
            <p>Hi ${data.userName},</p>
            <p>Congratulations! Your registration for <strong>${data.eventTitle}</strong> has been confirmed.</p>
            
            <div class="event-details">
              <h3>Event Details</h3>
              <div class="detail-row">
                <span class="detail-label">Event:</span>
                <span class="detail-value">${data.eventTitle}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${data.eventDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Location:</span>
                <span class="detail-value">${data.eventLocation}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Category:</span>
                <span class="detail-value">${data.registrationType}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Amount Paid:</span>
                <span class="detail-value">₹${data.amount.toLocaleString()}</span>
              </div>
            </div>

            ${data.bibNumber ? `
              <div class="bib-number">
                <p style="margin: 0; font-size: 14px;">Your Bib Number</p>
                <h2>${data.bibNumber}</h2>
              </div>
            ` : ''}

            <p><strong>What's Next?</strong></p>
            <ul>
              <li>Save this email for your records</li>
              <li>Arrive at the venue 30 minutes before the event</li>
              <li>Bring a valid ID for verification</li>
              <li>Collect your race kit at the registration desk</li>
            </ul>

            <center>
              <a href="${process.env.NEXTAUTH_URL}/account/registrations" class="button">View My Registrations</a>
            </center>

            <p>See you at the event! 🏃‍♂️</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} FitnessHub. All rights reserved.</p>
            <p>Questions? Contact us at support@fitnesshub.com</p>
          </div>
        </div>
      </body>
    </html>
  `,

    emailVerification: (data: { userName: string; verificationUrl: string }) => `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366F1 0%, #10B981 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #6366F1; color: white; padding: 15px 40px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
          .footer { text-align: center; padding: 20px; color: #6c757d; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✉️ Verify Your Email</h1>
          </div>
          <div class="content">
            <p>Hi ${data.userName},</p>
            <p>Welcome to FitnessHub! Please verify your email address to complete your registration.</p>
            
            <center>
              <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            </center>

            <p>Or copy and paste this link into your browser:</p>
            <p style="background: white; padding: 15px; border-radius: 6px; word-break: break-all; font-size: 14px;">
              ${data.verificationUrl}
            </p>

            <p><strong>This link will expire in 24 hours.</strong></p>

            <p>If you didn't create an account, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} FitnessHub. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `,

    otpEmail: (data: { userName: string; otp: string }) => `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366F1 0%, #10B981 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; padding: 30px; text-align: center; border-radius: 8px; margin: 20px 0; }
          .otp-code { font-size: 48px; font-weight: bold; color: #6366F1; letter-spacing: 10px; }
          .footer { text-align: center; padding: 20px; color: #6c757d; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Your Verification Code</h1>
          </div>
          <div class="content">
            <p>Hi ${data.userName},</p>
            <p>Your one-time password (OTP) for FitnessHub is:</p>
            
            <div class="otp-box">
              <div class="otp-code">${data.otp}</div>
            </div>

            <p><strong>This code will expire in 10 minutes.</strong></p>

            <p>If you didn't request this code, please ignore this email or contact support if you have concerns.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} FitnessHub. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `,
};
