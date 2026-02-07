import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, type, message } = body;

        // TODO: Integrate with Nodemailer or Resend
        // Example with Resend:
        // await resend.emails.send({
        //   from: 'Contact Form <onboarding@resend.dev>',
        //   to: process.env.ADMIN_EMAIL,
        //   subject: `[${type}] New Contact Message from ${name}`,
        //   text: message,
        // });

        console.log('Contact form submission:', body);

        return NextResponse.json({ success: true, message: 'Message sent successfully' });
    } catch (error) {
        console.error('Contact form error:', error);
        return NextResponse.json({ success: false, error: 'Failed to send message' }, { status: 500 });
    }
}
