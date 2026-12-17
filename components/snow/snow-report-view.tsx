import { ArrowUpIcon, WindIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { HeightReport, MountainReport, SnowReport } from "@/lib/snow/forecast";
import { formatAlt } from "@/lib/snow/judge";
import { WEATHER_MODEL, type Thresholds } from "@/lib/snow/spots";
import { LAPSE_RATE_C_PER_KM } from "@/lib/snow/temperature";

const temp = (c: number, digits = 1) => `${c.toFixed(digits)}℃`;
const signedM = (m: number) => `${m > 0 ? "+" : ""}${m}m`;
const met = (ok: boolean) => (ok ? "충족" : "못 미침");
const cardId = (m: MountainReport) => `mountain-${m.heights[0].officialAltM}`;

export function SnowBasis({ thresholds }: { thresholds: Thresholds }) {
  return (
    <Alert>
      <AlertDescription className="flex flex-col gap-1">
        <p>모든 값은 기상 모델 {WEATHER_MODEL.label}의 예보 값이며 실측이 아닙니다.</p>
        <p>
          적설량은 그 높이의 눈 깊이가 아니라 주변 지역 격자 값입니다. 그 지역 격자의 적설량으로 눈이 왔는지를 보고,
          그 높이의 기온으로 눈이 남아 있는지를 가릅니다.
        </p>
        <p>
          기준: 격자 적설량 {thresholds.snowDepthM} m 이상 · 그 높이의 최저기온 {thresholds.minTempC}℃ 이하(기상청
          공식 고도로 1km당 {LAPSE_RATE_C_PER_KM}℃ 보정) · 강풍 단서 {thresholds.strongWindKmh} km/h 이상
        </p>
      </AlertDescription>
    </Alert>
  );
}

function HeightRow({ h, thresholds }: { h: HeightReport; thresholds: Thresholds }) {
  const { snowOk, tempOk, remains } = h.judgement;
  return (
    <section className="flex flex-col gap-2 border-t pt-3 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-medium">
          {h.name} · {formatAlt(h.officialAltM)}
        </h3>
        <Badge variant={remains ? "default" : "outline"}>{remains ? "눈 남아 있음" : "남아 있다고 보기 어려움"}</Badge>
        {h.strongWind && (
          <Badge variant="destructive">
            <WindIcon data-icon="inline-start" />
            강풍 단서: 최대 풍속 {h.maxWindKmh} km/h
          </Badge>
        )}
      </div>
      <dl className="grid gap-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
        <dt className="text-muted-foreground">① 격자 적설량</dt>
        <dd>
          {h.snowDepthM.toFixed(2)} m (주변 지역 값) · 기준 {thresholds.snowDepthM} m 이상 → {met(snowOk)}
        </dd>
        <dt className="text-muted-foreground">② 그 높이의 최저기온</dt>
        <dd>
          보정 전 {temp(h.rawMinTempC)} ({formatAlt(h.sourceElevationM)} 기준) · 고도 차이 {signedM(h.altitudeDiffM)} ·
          보정 후 {temp(h.correctedMinTempC, 2)} · 기준 {thresholds.minTempC}℃ 이하 → {met(tempOk)}
        </dd>
        <dt className="text-muted-foreground">참고(판정에 쓰지 않음)</dt>
        <dd>
          낮 최고기온 {temp(h.correctedMaxTempC)} · 최대 풍속 {h.maxWindKmh} km/h
        </dd>
      </dl>
    </section>
  );
}

function MountainCard({
  m,
  thresholds,
  jumpTo,
}: {
  m: MountainReport;
  thresholds: Thresholds;
  jumpTo: MountainReport | undefined;
}) {
  return (
    <Card id={cardId(m)} role="article" aria-labelledby={`${cardId(m)}-title`} className="scroll-mt-6">
      <CardHeader>
        <CardTitle>
          <h2 id={`${cardId(m)}-title`}>{m.mountain}</h2>
        </CardTitle>
        <CardDescription className="text-base text-foreground">{m.verdict.text}</CardDescription>
        <CardAction>
          <Badge variant={m.verdict.remains ? "default" : "outline"}>
            {m.verdict.remains ? "눈 남아 있음" : "남아 있다고 보기 어려움"}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {m.heights.map((h) => (
          <HeightRow key={h.officialAltM} h={h} thresholds={thresholds} />
        ))}
      </CardContent>
      {!m.verdict.remains && jumpTo && (
        <CardFooter>
          <a href={`#${cardId(jumpTo)}`} className={buttonVariants({ variant: "outline" })}>
            <ArrowUpIcon data-icon="inline-start" />
            눈 남은 후보로 이동: {jumpTo.mountain} ({formatAlt(jumpTo.lowestRemainingAltM!)}부터)
          </a>
        </CardFooter>
      )}
    </Card>
  );
}

export function SnowReportView({ report, thresholds }: { report: SnowReport; thresholds: Thresholds }) {
  const [date, hour] = report.snowAt.split("T");
  const top = report.mountains.find((m) => m.verdict.remains);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        적설 기준 시각 {date} {hour} (한국 시간) · 기온·풍속 기준 {report.date} 하루 (한국 시간)
      </p>
      {!top && <p className="font-medium">오늘 눈이 남아 있는 후보가 없습니다.</p>}
      {report.mountains.map((m) => (
        <MountainCard key={m.mountain} m={m} thresholds={thresholds} jumpTo={top} />
      ))}
    </div>
  );
}
