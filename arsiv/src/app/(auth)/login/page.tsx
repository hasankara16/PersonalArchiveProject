"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "@/lib/validations/auth";
import { signIn } from "../actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useNotification } from "@/hooks/useNotification";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const notify = useNotification();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);
    try {
      const result = await signIn(data.email, data.password);
      if (result?.error) {
        notify.error(result.error);
      }
    } catch {
      // signIn basarili olursa redirect atar, catch'e duser
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-text-primary mb-1">Giriş Yap</h2>
      <p className="text-text-secondary text-sm mb-8">
        Arşivinize erişin.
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

        <Input
          id="password"
          type="password"
          label="Şifre"
          placeholder="Şifrenizi girin"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" isLoading={isLoading} className="w-full mt-2">
          Giriş Yap
        </Button>
      </form>

      <p className="text-center text-text-muted text-sm mt-6">
        Hesabınız yok mu?{" "}
        <Link
          href="/register"
          className="text-accent-primary hover:text-accent-hover transition-colors"
        >
          Kayıt olun
        </Link>
      </p>
    </div>
  );
}
