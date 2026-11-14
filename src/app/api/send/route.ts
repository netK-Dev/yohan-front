import { ClientConfirmationTemplate } from '../../../email/templates/email-template';
import { YohanNotificationTemplate } from '../../../email/templates/yohan-notification-template';
import { ContactFormSchema } from '@/lib/types/contact';
import { Resend } from 'resend';
import { z } from 'zod';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, subject, message, company } =
      ContactFormSchema.parse(body);

    // Check the honeypot on the server as well as in the browser.
    if (company.trim()) {
      return Response.json({
        success: true,
        message: 'Message envoyé avec succès.',
      });
    }

    const suppliedKey = request.headers.get('Idempotency-Key');
    if (suppliedKey && !z.uuid().safeParse(suppliedKey).success) {
      return Response.json(
        { error: 'Identifiant de message invalide.' },
        { status: 400 }
      );
    }
    const submissionId = suppliedKey || crypto.randomUUID();

    if (!process.env.RESEND_API_KEY) {
      return Response.json(
        {
          error:
            "Le service d'envoi d'emails est momentanément indisponible. Réessayez plus tard.",
        },
        { status: 503 }
      );
    }
    const resend = new Resend(process.env.RESEND_API_KEY);

    // Receipt by the owner determines success. Never confirm a lost message.
    const notificationResult = await resend.emails.send(
      {
        from:
          process.env.RESEND_FROM_NOTIF ||
          'Portfolio Contact <onboarding@resend.dev>',
        to: ['yohandoens.yd@gmail.com'],
        replyTo: email,
        subject: `Nouveau contact: ${fullName} - ${subject}`,
        react: YohanNotificationTemplate({
          clientName: fullName,
          clientEmail: email,
          subject,
          message,
        }),
      },
      { idempotencyKey: `contact-notification/${submissionId}` }
    );

    if (notificationResult.error) {
      console.error('Erreur envoi notification:', notificationResult.error);
      return Response.json(
        { error: "Votre message n'a pas pu être transmis. Réessayez." },
        { status: 502 }
      );
    }

    let confirmationSent = false;
    try {
      const confirmationResult = await resend.emails.send(
        {
          from:
            process.env.RESEND_FROM_CLIENT ||
            'Yohan Doens <onboarding@resend.dev>',
          to: [email],
          subject: 'Confirmation de réception de votre message',
          react: ClientConfirmationTemplate({ clientName: fullName, subject }),
        },
        { idempotencyKey: `contact-confirmation/${submissionId}` }
      );
      confirmationSent = !confirmationResult.error;
      if (confirmationResult.error)
        console.error('Erreur envoi confirmation:', confirmationResult.error);
    } catch (error) {
      console.error('Erreur envoi confirmation:', error);
    }

    return Response.json({
      success: true,
      confirmationSent,
      message: confirmationSent
        ? 'Message envoyé avec succès ! Une confirmation vous a été envoyée par email.'
        : 'Message transmis à Yohan. La confirmation par email est momentanément indisponible.',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: 'Données invalides', details: error.issues },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return Response.json({ error: 'Corps JSON invalide' }, { status: 400 });
    }
    console.error('Erreur API send:', error);
    return Response.json(
      { error: "Votre message n'a pas pu être transmis. Réessayez." },
      { status: 502 }
    );
  }
}
