import { NuevoReporteForm } from "@/components/NuevoReporteForm";
import { primeraCadenaDeQuery } from "@/lib/searchParamsPrimero";

export default async function NuevoReportePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const ubicacionAutomatica =
    primeraCadenaDeQuery(sp.desde)?.trim().toLowerCase() === "mapa";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <NuevoReporteForm ubicacionAutomaticaDesdeMapa={ubicacionAutomatica} />
    </div>
  );
}
