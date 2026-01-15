"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const createTransactionSchema = z.object({
  accountId: z.string().min(1, "Conta é obrigatória"),
  amount: z
    .number()
    .positive("O valor deve ser maior que zero")
    .max(100000000, "Valor muito alto"),
});

type CreateTransactionFormData = z.infer<typeof createTransactionSchema>;

export default function CreateTransactionPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateTransactionFormData>({
    resolver: zodResolver(createTransactionSchema),
  });

  const onSubmit = async (data: CreateTransactionFormData) => {
    setSubmitError(null);

    try {
      const payload = {
        accountId: data.accountId,
        amount: Math.round(data.amount * 100),
      };

      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = "Não foi possível criar a transação.";

        try {
          const body = await response.json();

          if (typeof body?.message === "string") {
            message = body.message;
          }
        } catch {}

        setSubmitError(message);
        return;
      }

      reset();
      router.push("/transactions");
    } catch {
      setSubmitError(
        "Falha ao se conectar à API. Verifique se ela está em execução.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-8">
      <div className="mx-auto max-w-lg space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Nova transação
          </h1>
        </header>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-1">
            <label
              htmlFor="accountId"
              className="block text-sm font-medium text-slate-700"
            >
              Conta
            </label>
            <input
              id="accountId"
              type="text"
              autoComplete="off"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700"
              {...register("accountId")}
            />
            {errors.accountId && (
              <p className="text-xs text-rose-600">
                {errors.accountId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-slate-700"
            >
              Valor (em R$)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700"
              {...register("amount", { valueAsNumber: true })}
            />
            {errors.amount && (
              <p className="text-xs text-rose-600">{errors.amount.message}</p>
            )}
          </div>

          {submitError && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {submitError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/transactions")}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Salvando..." : "Salvar transação"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
