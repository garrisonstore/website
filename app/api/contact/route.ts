import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      )
    }

    // TODO: Send email via Resend or Nodemailer
    // await resend.emails.send({
    //   from: 'contact@garrisonstore.pk',
    //   to: process.env.ADMIN_EMAIL!,
    //   subject: subject ? `[Contact] ${subject}` : `New message from ${name}`,
    //   html: `
    //     <p><strong>From:</strong> ${name} (${email})</p>
    //     ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
    //     ${subject ? `<p><strong>Subject:</strong> ${subject}</p>` : ''}
    //     <p><strong>Message:</strong></p>
    //     <p>${message}</p>
    //   `,
    // })

    console.log('[Contact Form]', { name, email, phone, subject, message })

    return NextResponse.json({
      success: true,
      message: 'Your message has been received. We\'ll get back to you within 24 hours.',
    })
  } catch (error) {
    console.error('[Contact API Error]', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again later.' },
      { status: 500 }
    )
  }
}
