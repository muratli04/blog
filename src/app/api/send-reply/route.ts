import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { to, name, replyContent } = await req.json()
    if (!to || !replyContent) {
      return NextResponse.json({ error: 'Eksik alan' }, { status: 400 })
    }

    const payload = {
      sender: { name: 'Elif Akmeşe', email: 'elf.akmse208@gmail.com' },
      to: [{ email: to, name: name || '' }],
      subject: 'Re: Portfolyo Mesajınız',
      htmlContent: `<div style="font-family:sans-serif;color:#1a0028;max-width:600px">
        ${replyContent.split('\n').map((l: string) => `<p style="margin:0 0 8px">${l}</p>`).join('')}
      </div>`,
      textContent: replyContent,
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY!,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const err = await res.text()
      return NextResponse.json({ error: err }, { status: res.status })
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
