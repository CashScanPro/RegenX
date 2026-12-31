import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const schema = z.object({
    email: z.string().email(),
  });

/**
 * POST /api/auth/reset-password
 *
 * Déclenche la réinitialisation du mot de passe via Supabase.
 *
 * Body: { email: string }
 */
export async function POST(request: Request) {
    try {
          const body = await request.json();
          const { email } = schema.parse(body);

          const supabase = await createClient();
          const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://regenx-phi.vercel.app';

          // Déclencher le reset Supabase (envoie aussi son propre email)
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: `${appUrl}/reset-password`,
                });

          if (resetError) {
                  console.error('[Reset Password] Supabase error:', resetError.message);
                  // Ne pas révéler si l'email existe ou non
      return NextResponse.json({ success: true }, { status: 200 });
    }

    // Supabase envoie l'email (modèle FR / EN / IT) avec le lien sécurisé.
    // Un second email partait d'ici avec un lien sans jeton, donc inutilisable : supprimé.
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Email invalide', details: error.errors },
        { status: 400 }
      );
    }
    console.error('[Reset Password API Error]', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}
