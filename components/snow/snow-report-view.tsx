import { ArrowDownIcon, ArrowUpIcon, CheckIcon, WindIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { HeightReport, MountainReport, SnowReport } from "@/lib/snow/forecast";
import { formatAlt } from "@/lib/snow/judge";
import { WEATHER_MODEL, type Thresholds } from "@/lib/snow/spots";
import { LAPSE_RATE_C_PER_KM } from "@/lib/snow/temperature";
import { cn } from "@/lib/utils";

const temp = (c: number, digits = 1) => `${c.toFixed(digits)}℃`;
const signedM = (m: number) => `${m > 0 ? "+" : ""}${m}m`;
const cardId = (m: MountainReport) => `mountain-${m.heights[0].officialAltM}`;
const remainsLabel = (ok: boolean) => (ok ? "눈 남아 있음" : "남아 있다고 보기 어려움");

export function SnowBasis({ thresholds }: { thresholds: Thresholds }) {
  return (
    <Alert className="bg-muted">
      <AlertDescription className="flex flex-col gap-1.5">
        <p>
          모든 값은 기상 모델 {WEATHER_MODEL.label}의 예보 값이며 실측이 아닙니다. 적설량은 그 높이의 눈 깊이가 아니라
          주변 지역 격자 값입니다. 그 지역 격자의 적설량으로 눈이 왔는지를 보고, 그 높이의 기온으로 눈이 남아 있는지를
          가릅니다.
        </p>
        <p className="text-foreground">
          기준: 격자 적설량 {thresholds.snowDepthM} m 이상 · 그 높이의 최저기온 {thresholds.minTempC}℃ 이하(기상청
          공식 고도로 1km당 {LAPSE_RATE_C_PER_KM}℃ 보정) · 강풍 단서 {thresholds.strongWindKmh} km/h 이상
        </p>
      </AlertDescription>
    </Alert>
  );
}

function MetBadge({ ok }: { ok: boolean }) {
  return ok ? (
    <Badge variant="success">
      <CheckIcon data-icon="inline-start" />
      충족
    </Badge>
  ) : (
    <Badge variant="outline">
      <XIcon data-icon="inline-start" />
      못 미침
    </Badge>
  );
}

function Condition({ label, value, ok, detail }: { label: string; value: ReactNode; ok: boolean; detail: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          {value}{" "}
          <MetBadge ok={ok} />
        </div>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </dd>
    </div>
  );
}

function HeightRow({ h, thresholds, idPrefix }: { h: HeightReport; thresholds: Thresholds; idPrefix: string }) {
  const { snowOk, tempOk, remains } = h.judgement;
  const titleId = `${idPrefix}-${h.officialAltM}`;
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 border-t pt-3 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={titleId} className="font-medium">
          {h.name} · {formatAlt(h.officialAltM)}
        </h3>
        <Badge variant={remains ? "default" : "outline"}>{remainsLabel(remains)}</Badge>
        {h.strongWind && (
          <Badge variant="secondary">
            <WindIcon data-icon="inline-start" />
            강풍 단서: 최대 풍속 {h.maxWindKmh} km/h
          </Badge>
        )}
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <Condition
          label="① 격자 적설량"
          value={<span className="text-xl font-semibold tabular-nums">{h.snowDepthM.toFixed(2)} m</span>}
          ok={snowOk}
          detail={`주변 지역 값 · 기준 ${thresholds.snowDepthM} m 이상`}
        />
        <Condition
          label="② 그 높이의 최저기온"
          value={
            <span className="flex items-baseline gap-1">
              <span className="text-sm font-medium text-muted-foreground">보정 후</span>{" "}
              <span className="text-xl font-semibold tabular-nums">{temp(h.correctedMinTempC, 2)}</span>
            </span>
          }
          ok={tempOk}
          detail={`보정 전 ${temp(h.rawMinTempC)} (${formatAlt(h.sourceElevationM)} 기준) · 고도 차이 ${signedM(h.altitudeDiffM)} · 기준 ${thresholds.minTempC}℃ 이하`}
        />
      </dl>
      <p className="text-sm text-muted-foreground">
        참고(판정에 쓰지 않음) · 낮 최고기온 {temp(h.correctedMaxTempC)} · 최대 풍속 {h.maxWindKmh} km/h
      </p>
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
    <Card id={cardId(m)} role="article" aria-labelledby={`${cardId(m)}-title`} className="scroll-mt-6 shadow-sm">
      <CardHeader>
        <CardTitle>
          <h2 id={`${cardId(m)}-title`}>{m.mountain}</h2>
        </CardTitle>
        <CardDescription className="text-base text-foreground">{m.verdict.text}</CardDescription>
        <CardAction>
          <Badge variant={m.verdict.remains ? "default" : "outline"}>{remainsLabel(m.verdict.remains)}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {m.heights.map((h) => (
          <HeightRow key={h.officialAltM} h={h} thresholds={thresholds} idPrefix={cardId(m)} />
        ))}
      </CardContent>
      {!m.verdict.remains && jumpTo && (
        <CardFooter>
          <a href={`#${cardId(jumpTo)}`} className={buttonVariants()}>
            <ArrowUpIcon data-icon="inline-start" />
            눈 남은 후보로 이동: {jumpTo.mountain}
          </a>
        </CardFooter>
      )}
    </Card>
  );
}

function SnowSummaryStrip({ remaining }: { remaining: MountainReport[] }) {
  return (
    <nav aria-label="눈 남은 후보" className="flex flex-col gap-2">
      <p className="font-medium">눈 남은 후보 {remaining.length}곳 · 눈 남은 높이가 낮은 순</p>
      <ul className="flex flex-wrap gap-2">
        {remaining.map((m) => (
          <li key={m.mountain}>
            <a
              href={`#${cardId(m)}`}
              className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "border-foreground/50 hover:bg-muted")}
            >
              {m.mountain}{" "}
              <span className="text-muted-foreground tabular-nums">{formatAlt(m.verdict.lowestRemainingAltM!)}</span>
              <ArrowDownIcon data-icon="inline-end" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SnowReportView({ report, thresholds }: { report: SnowReport; thresholds: Thresholds }) {
  const [date, hour] = report.snowAt.split("T");
  const remaining = report.mountains.filter((m) => m.verdict.remains);
  const top = remaining[0];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        적설 기준 시각 {date} {hour} (한국 시간) · 기온·풍속 기준 {report.date} 하루 (한국 시간)
      </p>
      {top ? (
        <SnowSummaryStrip remaining={remaining} />
      ) : (
        <p className="font-medium">오늘 눈이 남아 있는 후보가 없습니다.</p>
      )}
      {report.mountains.map((m) => (
        <MountainCard key={m.mountain} m={m} thresholds={thresholds} jumpTo={top} />
      ))}
    </div>
  );
}
