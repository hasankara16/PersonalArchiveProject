"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "@/lib/validations/auth";
import { signUp } from "../actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useNotification } from "@/hooks/useNotification";

function getPasswordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ["Çok zayıf", "Zayıf", "Orta", "Güçlü", "Çok güçlü"];
  return { score, label: labels[Math.min(score, labels.length - 1)] };
}

const strengthColors = [
  "bg-status-error",
  "bg-status-error",
  "bg-status-warning",
  "bg-status-success",
  "bg-status-success",
];

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const notify = useNotification();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch("password", "");
  const strength = getPasswordStrength(password);

  async function onSubmit(data: RegisterFormData) {
    setIsLoading(true);
    try {
      const result = await signUp(data.email, data.password);
      if (result.error) {
        notify.error(result.error);
      } else if (result.success) {
        setSuccessMessage(result.success);
        notify.success(result.success);
      }
    } catch {
      notify.error("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }

  if (successMessage) {
    return (
      <div className="text-center">
        <h2 className="font-display text-2xl text-text-primary mb-4">
          Kayıt Başarılı
        </h2>
        <p className="text-text-secondary mb-6">{successMessage}</p>
        <Link
          href="/login"
          className="text-accent-primary hover:text-accent-hover transition-colors text-sm"
        >
          Giriş sayfasına dön
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-text-primary mb-1">Kayıt Ol</h2>
      <p className="text-text-secondary text-sm mb-8">
        Arşivinizi oluşturmaya başlayın.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Input
          id="email"
          type="email"
          label="E-posta"
          placeholder="ornek@mail.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div>
          <Input
            id="password"
            type="password"
            label="Şifre"
            placeholder="En az 8 karakter"
            error={errors.password?.message}
            {...register("password")}
          />
          {password.length > 0 && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i < strength.score ? strengthColors[strength.score - 1] : "bg-bg-subtle"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-text-muted">{strength.label}</p>
            </div>
          )}
        </div>

        <Input
          id="confirmPassword"
          type="password"
          label="Şifre Tekrar"
          placeholder="Şifrenizi tekrar girin"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" isLoading={isLoading} className="w-full mt-2">
          Kayıt Ol
        </Button>
      </form>

      <p className="text-center text-text-muted text-sm mt-6">
        Zaten hesabınız var mı?{" "}
        <Link
          href="/login"
          className="text-accent-primary hover:text-accent-hover transition-colors"
        >
          Giriş yapın
        </Link>
      </p>
    </div>
  );
}
