import { connection } from "next/server";
import { Suspense } from "react";

import { SnowBasis, SnowReportView } from "@/components/snow/snow-report-view";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { loadReport } from "@/lib/snow/load";
import { THRESHOLDS } from "@/lib/snow/spots";

async function SnowList() {
  // Render at request time so every refresh fetches today's values.
  await connection();
  const report = await loadReport().catch((error: unknown) => {
    console.error("Failed to load forecast", error);
    return null;
  });
  if (!report) {
    return (
      <Alert variant="destructive">
        <AlertTitle>기상 값을 불러오지 못했습니다</AlertTitle>
        <AlertDescription>값이 없어서 판정하지 않았습니다. 잠시 뒤 새로고침해 주세요.</AlertDescription>
      </Alert>
    );
  }
  return <SnowReportView report={report} thresholds={THRESHOLDS} />;
}

function SnowListLoading() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="기상 값을 불러오는 중">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-48 w-full" />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">지금 걸을 높이에 눈이 남아 있는 산</h1>
        <SnowBasis thresholds={THRESHOLDS} />
      </header>
      <Suspense fallback={<SnowListLoading />}>
        <SnowList />
      </Suspense>
    </main>
  );
}
