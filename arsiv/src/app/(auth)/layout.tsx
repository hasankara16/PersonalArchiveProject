import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-bg-base flex">
      {/* Sol panel — dekoratif */}
      <div className="hidden lg:flex lg:w-1/2 bg-bg-surface items-center justify-center border-r border-border-subtle">
        <div className="max-w-md px-12 text-center">
          <h1 className="font-display text-5xl text-text-primary mb-4">
            Kişisel Arşiv
          </h1>
          <div className="w-16 h-px bg-accent-primary mx-auto mb-6" />
          <p className="font-body text-text-secondary text-lg italic leading-relaxed">
            &ldquo;Bir antika kitaplığın huzurunu dijital ortama taşıyoruz.&rdquo;
          </p>
          <p className="font-mono text-xs text-text-muted mt-8 tracking-widest uppercase">
            Kişisel Kültürel Arşiv
          </p>
        </div>
      </div>

      {/* Sag panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobilde logo */}
          <div className="lg:hidden text-center mb-10">
            <h1 className="font-display text-3xl text-text-primary mb-2">
              Kişisel Arşiv
            </h1>
            <div className="w-12 h-px bg-accent-primary mx-auto" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
