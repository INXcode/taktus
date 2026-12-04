/**
 * Zugriff auf die Umgebungsvariablen.
 *
 * Die Werte werden **in** den Funktionen gelesen, nicht auf Modulebene. Der
 * Grund ist konkret: `pnpm build` läuft in der CI ohne Supabase-Variablen (der
 * Build-Job setzt nur `GIT_SHA`). Ein Wurf beim Import würde den Build
 * abbrechen, obwohl zur Bauzeit niemand die Datenbank braucht.
 *
 * Fehlt ein Wert zur Laufzeit, bricht der Aufruf dagegen sofort und mit
 * Nennung des Namens ab. Ein stiller Ausfall wäre hier das größere Übel: Eine
 * Anwendung, die ohne Schlüssel startet und erst beim ersten Zugriff
 * merkwürdig wird, verschleiert die Ursache.
 *
 * Beschreibung jeder Variable und die Folgen ihres Fehlens: `.env.example`.
 */

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(
      `Umgebungsvariable ${name} fehlt. Vorlage und Erläuterung stehen in .env.example.`,
    );
  }
  return value;
}

/**
 * Öffentliche Basisadresse der Supabase-API.
 *
 * Wohin der Server seine Anfragen schickt, bestimmt `supabaseServerUrl()`.
 * Diese Adresse wird dafür nur noch als Rückfall gebraucht -- und für den
 * Namen des Sitzungs-Cookies (`supabaseAuthCookieName()`).
 */
export function supabaseUrl(): string {
  return required("NEXT_PUBLIC_SUPABASE_URL");
}

/**
 * Die Adresse, unter der **der Server** Supabase anspricht.
 *
 * Der Browser spricht Supabase nie an: Anmeldung, zweiter Faktor und jede
 * Abfrage laufen über Server Actions und Server-Komponenten. Die API braucht
 * deshalb keine öffentliche Route. Ein Betreiber setzt dann
 * `SUPABASE_INTERNAL_URL` auf die Adresse im gemeinsamen Docker-Netz, etwa
 * `http://supabase-kong-<uuid>:8000` (docs/betrieb.md).
 *
 * Fehlt die Variable, gilt die öffentliche Adresse -- in der lokalen
 * Entwicklung der Normalfall, im Betrieb der Rückweg. Bewusst ohne
 * `NEXT_PUBLIC_`: Der Wert wird zur Laufzeit gelesen, nicht ins Image gebacken.
 */
export function supabaseServerUrl(): string {
  return process.env.SUPABASE_INTERNAL_URL?.trim() || supabaseUrl();
}

/**
 * Name des Sitzungs-Cookies, an die **öffentliche** Adresse gebunden.
 *
 * Die Bibliothek bildet ihn sonst aus der Adresse, die der Client anspricht:
 * `sb-<erstes Label des Hostnamens>-auth-token`. Mit einer internen Adresse
 * hiesse das Cookie anders, und jede bestehende Sitzung ginge beim Umstellen
 * verloren. Dieselbe Formel, nur an die öffentliche Adresse gebunden -- so
 * lesen Server-Client und Proxy immer dasselbe Cookie.
 */
export function supabaseAuthCookieName(): string {
  return `sb-${new URL(supabaseUrl()).hostname.split(".")[0]}-auth-token`;
}

/**
 * Öffentlicher Schlüssel. Darf im Browser landen -- er unterliegt
 * vollständig der Row Level Security.
 */
export function supabaseAnonKey(): string {
  return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

/**
 * Service-Role-Schlüssel. **Umgeht sämtliche RLS-Policies.**
 *
 * Bewusst ohne `NEXT_PUBLIC_`-Präfix, damit Next.js ihn nicht ins
 * Client-Bundle übernimmt. Diese Funktion wird ausschließlich aus
 * `src/lib/supabase/admin.ts` aufgerufen, das `server-only` importiert.
 */
export function supabaseServiceRoleKey(): string {
  return required("SUPABASE_SERVICE_ROLE_KEY");
}

/**
 * Öffentliche Adresse der Anwendung. Grundlage für die Rücksprungadressen in
 * Bestätigungs- und Zurücksetzen-Mails.
 */
export function siteUrl(): string {
  return required("NEXT_PUBLIC_SITE_URL");
}
