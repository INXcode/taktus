import { afterEach, describe, expect, it, vi } from "vitest";
import { supabaseAuthCookieName, supabaseServerUrl } from "@/lib/env";

const OEFFENTLICH = "https://api.beispiel.invalid";
const INTERN = "http://supabase-kong-abc123:8000";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("supabaseServerUrl", () => {
  it("nimmt die interne Adresse, wenn sie gesetzt ist", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", OEFFENTLICH);
    vi.stubEnv("SUPABASE_INTERNAL_URL", INTERN);
    expect(supabaseServerUrl()).toBe(INTERN);
  });

  /*
   * Der Rückfall ist der Normalfall in der Entwicklung und der Rückweg im
   * Betrieb: Dieselbe Anwendung läuft mit und ohne öffentliche Route.
   */
  it("fällt ohne interne Adresse auf die öffentliche zurück", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", OEFFENTLICH);
    vi.stubEnv("SUPABASE_INTERNAL_URL", "");
    expect(supabaseServerUrl()).toBe(OEFFENTLICH);
  });

  it("behandelt eine Variable aus Leerzeichen wie eine fehlende", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", OEFFENTLICH);
    vi.stubEnv("SUPABASE_INTERNAL_URL", "   ");
    expect(supabaseServerUrl()).toBe(OEFFENTLICH);
  });

  it("schneidet Leerzeichen ab, die beim Eintragen mitgekommen sind", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", OEFFENTLICH);
    vi.stubEnv("SUPABASE_INTERNAL_URL", ` ${INTERN}\n`);
    expect(supabaseServerUrl()).toBe(INTERN);
  });
});

describe("supabaseAuthCookieName", () => {
  /*
   * Der Kern der Umstellung: Würde der Name aus der internen Adresse
   * gebildet, hiesse das Cookie `sb-supabase-auth-token`, und jede
   * bestehende Sitzung wäre beim Deploy verloren.
   */
  it("hängt an der öffentlichen Adresse, auch wenn die interne gesetzt ist", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", OEFFENTLICH);
    vi.stubEnv("SUPABASE_INTERNAL_URL", INTERN);
    expect(supabaseAuthCookieName()).toBe("sb-api-auth-token");
  });

  it("folgt der Formel der Bibliothek, auch lokal", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:44421");
    expect(supabaseAuthCookieName()).toBe("sb-127-auth-token");
  });
});
