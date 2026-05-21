import Link from "next/link";
import { RegistroForm } from "@/components/RegistroForm";

export default function RegistroPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 w-full max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Volver al inicio
        </Link>
      </div>
      <RegistroForm />
    </div>
  );
}
