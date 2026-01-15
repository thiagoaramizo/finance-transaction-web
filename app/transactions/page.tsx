"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type Transaction = {
  id: string;
  accountId: string;
  amount: number;
  createdAt: string;
};

type OrderBy = "id" | "amount" | "accountId" | "createdAt";

type OrderDirection = "asc" | "desc";

function formatAmount(amountInCents: number): string {
  const amountInReais = amountInCents / 100;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amountInReais);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function getNumberFromValue(value: string | null, defaultValue: number): number {
  if (!value) {
    return defaultValue;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return defaultValue;
  }

  if (parsed <= 0) {
    return defaultValue;
  }

  return parsed;
}

function getOrderByFromValue(value: string | null): OrderBy {
  if (value === "id") return "id";
  if (value === "amount") return "amount";
  if (value === "accountId") return "accountId";

  return "createdAt";
}

function getOrderFromValue(value: string | null): OrderDirection {
  if (value === "asc") return "asc";

  return "desc";
}

export default function TransactionsPage() {
  const searchParams = useSearchParams();

  const page = useMemo(
    () => getNumberFromValue(searchParams.get("page"), 1),
    [searchParams],
  );

  const take = useMemo(
    () => getNumberFromValue(searchParams.get("take"), 10),
    [searchParams],
  );

  const orderBy = useMemo(
    () => getOrderByFromValue(searchParams.get("orderBy")),
    [searchParams],
  );

  const order = useMemo(
    () => getOrderFromValue(searchParams.get("order")),
    [searchParams],
  );

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTransactions() {
      setIsLoading(true);
      setError(null);

      try {
        const url = new URL("/transactions", API_BASE_URL);

        url.searchParams.set("take", String(take));
        url.searchParams.set("page", String(page));
        url.searchParams.set("orderBy", orderBy);
        url.searchParams.set("order", order);

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Não foi possível carregar as transações");
        }

        const data = (await response.json()) as Transaction[];

        setTransactions(data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setError("Não foi possível carregar as transações");
      } finally {
        setIsLoading(false);
      }
    }

    loadTransactions();

    return () => {
      controller.abort();
    };
  }, [page, take, orderBy, order, reloadToken]);

  const hasPreviousPage = page > 1;
  const hasNextPage = transactions.length === take;

  const buildUrl = (params: {
    page?: number;
    take?: number;
    orderBy?: OrderBy;
    order?: OrderDirection;
  }) => {
    const search = new URLSearchParams();

    search.set("page", String(params.page ?? page));
    search.set("take", String(params.take ?? take));
    search.set("orderBy", params.orderBy ?? orderBy);
    search.set("order", params.order ?? order);

    return `/transactions?${search.toString()}`;
  };

  const isOrderByActive = (value: OrderBy) => value === orderBy;
  const isOrderActive = (value: OrderDirection) => value === order;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900">
            Transações
          </h1>
          <p className="text-xs text-slate-500">
            Página {page} • Exibindo até {take} itens por página
          </p>
        </div>

        <Link
          href="/transactions/create"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-800 focus-visible:ring-offset-2"
        >
          Nova transação
        </Link>
      </header>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500">Ordenar por</span>
            <div className="flex flex-wrap gap-1">
              <Link
                href={buildUrl({ orderBy: "createdAt", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderByActive("createdAt")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Data
              </Link>
              <Link
                href={buildUrl({ orderBy: "amount", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderByActive("amount")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Valor
              </Link>
              <Link
                href={buildUrl({ orderBy: "accountId", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderByActive("accountId")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Conta
              </Link>
              <Link
                href={buildUrl({ orderBy: "id", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderByActive("id")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                ID
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Ordem</span>
            <div className="flex gap-1">
              <Link
                href={buildUrl({ order: "desc", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderActive("desc")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Desc
              </Link>
              <Link
                href={buildUrl({ order: "asc", page: 1 })}
                className={`rounded-full px-2 py-1 ${
                  isOrderActive("asc")
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Asc
              </Link>
            </div>
          </div>
        </div>

        {isLoading ? (
          <p className="px-6 py-8 text-sm text-slate-500">
            Carregando transações...
          </p>
        ) : error ? (
          <div className="flex items-center justify-between px-6 py-8 text-sm text-rose-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="rounded-md bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            >
              Tentar novamente
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-500">
            Nenhuma transação encontrada.
          </p>
        ) : (
          <>
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">
                    Conta
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">
                    Valor
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {transaction.id}
                    </td>
                    <td className="px-4 py-3 text-slate-900">
                      {transaction.accountId}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">
                      {formatAmount(transaction.amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-slate-500">
                      {formatDate(transaction.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {page}
                {transactions.length > 0 && ` • ${transactions.length} itens`}
              </span>
              <div className="flex gap-2">
                <Link
                  href={
                    hasPreviousPage ? buildUrl({ page: page - 1 }) : "#"
                  }
                  className={`rounded-md px-3 py-1 ${
                    hasPreviousPage
                      ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      : "cursor-not-allowed bg-slate-50 text-slate-300"
                  }`}
                  aria-disabled={!hasPreviousPage}
                >
                  Anterior
                </Link>
                <Link
                  href={hasNextPage ? buildUrl({ page: page + 1 }) : "#"}
                  className={`rounded-md px-3 py-1 ${
                    hasNextPage
                      ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      : "cursor-not-allowed bg-slate-50 text-slate-300"
                  }`}
                  aria-disabled={!hasNextPage}
                >
                  Próxima
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
