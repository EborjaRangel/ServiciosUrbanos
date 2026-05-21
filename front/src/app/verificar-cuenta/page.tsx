import Link from "next/link";

import { VerificarCuentaResultado } from "@/components/VerificarCuentaResultado";

export default async function VerificarCuentaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const tokenTrim = typeof token === "string" ? token.trim() : "";

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Volver al inicio
        </Link>
      </div>
      <VerificarCuentaResultado token={tokenTrim} />
    </div>
  );
}
