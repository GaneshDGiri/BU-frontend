import {
  CadreRateCard,
  ComputedMetrics,
  KPIPolicyConfig,
  LeverScore,
  PeriodFilter,
  ProfitabilityBucket,
  ProjectRecord,
  QuarterId,
  QuarterRevenueRecord,
  RAGStatus,
  StaffingByBucket,
} from '../types';
import { PROFITABILITY_BUCKETS } from '../sampleData/cadreRates';

export const QUARTERS: QuarterId[] = ['Q1', 'Q2', 'Q3', 'Q4'];

export function getQuartersForPeriod(period: PeriodFilter): QuarterId[] {
  return period === 'YTD' ? QUARTERS : [period];
}

export function getApprovedRevenueForProjectPeriod(
  projectId: string,
  fy: string,
  period: PeriodFilter,
  revenueRecords: QuarterRevenueRecord[],
  includePending = false
): number {
  const qs = getQuartersForPeriod(period);
  return qs.reduce((sum, q) => {
    const rec = revenueRecords.find(
      (r) => r.projectId === projectId && r.fy === fy && r.quarter === q
    );
    if (!rec) return sum;
    if (rec.status === 'Approved') return sum + rec.amount;
    if (includePending && rec.status === 'Pending Approval') return sum + rec.amount;
    return sum;
  }, 0);
}

export function computeMetricsFromInputs(params: {
  revenue: number;
  targetSgmPct: number;
  quarterCount: number;
  staffingList: StaffingByBucket[];
  rateCards: CadreRateCard[];
  policy: KPIPolicyConfig;
  ownerLabel?: string;
}): ComputedMetrics {
  const { revenue, targetSgmPct, staffingList, rateCards, policy, ownerLabel = 'Project Manager' } = params;
  const hours = policy.hoursPerFteQuarter;
  const qCount = Math.max(1, staffingList.length);

  // Sum FTE across selected quarters (average headcount for ratios/FTE KPIs; sum hours for cost)
  const bucketTotals: Record<ProfitabilityBucket, { billedSum: number; bufferSum: number; longTenureMax: number }> = {
    C: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    SM: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    M: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    A3: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    A2: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    A1: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    A0: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
    X: { billedSum: 0, bufferSum: 0, longTenureMax: 0 },
  };

  for (const st of staffingList) {
    for (const b of PROFITABILITY_BUCKETS) {
      bucketTotals[b].billedSum += st[b]?.billed ?? 0;
      bucketTotals[b].bufferSum += st[b]?.buffer ?? 0;
      bucketTotals[b].longTenureMax = Math.max(bucketTotals[b].longTenureMax, st[b]?.longTenure ?? 0);
    }
  }

  let directCost = 0;
  let rateCardPotentialRevenue = 0;
  let billedFteSum = 0;
  let bufferFteSum = 0;
  let bmiNumerator = 0;
  let juniorSum = 0;
  let seniorSum = 0;
  let fresherSum = 0;
  let longTenureFte = 0;

  const bucketBreakdown = PROFITABILITY_BUCKETS.map((b) => {
    const card = rateCards.find((r) => r.bucket === b)!;
    const billedSum = bucketTotals[b].billedSum;
    const bufferSum = bucketTotals[b].bufferSum;
    const totalSum = billedSum + bufferSum;

    const avgBilled = billedSum / qCount;
    const avgBuffer = bufferSum / qCount;
    const avgTotal = totalSum / qCount;
    const lt = bucketTotals[b].longTenureMax;

    const bCost = totalSum * hours * card.costBaselinePerHr;
    const bPotentialRev = billedSum * hours * card.derivedHourlyRate;

    directCost += bCost;
    rateCardPotentialRevenue += bPotentialRev;
    billedFteSum += billedSum;
    bufferFteSum += bufferSum;
    bmiNumerator += totalSum * card.bmiWeight;
    longTenureFte += lt;

    if (b === 'A2' || b === 'A1' || b === 'A0') juniorSum += totalSum;
    if (b === 'C' || b === 'SM' || b === 'M' || b === 'A3') seniorSum += totalSum;
    if (b === 'A1' || b === 'A0') fresherSum += totalSum;

    return {
      bucket: b,
      billedFte: avgBilled,
      bufferFte: avgBuffer,
      totalFte: avgTotal,
      longTenureFte: lt,
      hourlyCost: card.costBaselinePerHr,
      hourlyRate: card.derivedHourlyRate,
      directCost: bCost,
      rateCardPotential: bPotentialRev,
    };
  });

  const totalFteSum = billedFteSum + bufferFteSum;
  const billedFte = billedFteSum / qCount;
  const bufferFte = bufferFteSum / qCount;
  const totalFte = totalFteSum / qCount;

  const grossMargin = revenue - directCost;
  const sgmPct = revenue > 0 ? (grossMargin / revenue) * 100 : 0;
  const sgmDeviation = sgmPct - targetSgmPct;
  const costCeiling = revenue * (1 - targetSgmPct / 100);
  const bmi = totalFteSum > 0 ? bmiNumerator / totalFteSum : 0;
  const pyramidRatio = seniorSum > 0 ? juniorSum / seniorSum : 0;
  const fresherDensityPct = totalFteSum > 0 ? (fresherSum / totalFteSum) * 100 : 0;
  const hcUtilizationPct = totalFteSum > 0 ? (billedFteSum / totalFteSum) * 100 : 0;
  const rateRealizationPct =
    rateCardPotentialRevenue > 0 ? (revenue / rateCardPotentialRevenue) * 100 : 0;

  const revenuePerFte = totalFte > 0 ? revenue / totalFte : 0;
  const gmPerFte = totalFte > 0 ? grossMargin / totalFte : 0;

  // Score each of the 6 Health Score levers from 0..100
  const clamp = (v: number) => Math.max(0, Math.min(100, v));

  const sgmScore = revenue > 0 ? clamp(85 + (sgmPct - targetSgmPct) * 4.5) : 0;
  const hcUtilScore = clamp((hcUtilizationPct / Math.max(1, policy.targetHcUtilizationPct)) * 92);
  // BMI: lower or near target BMI is healthier (lower senior-heavy cost)
  const bmiScore =
    bmi > 0
      ? clamp(100 - Math.max(0, bmi - policy.targetBmi) * 35)
      : 0;
  const rateScore =
    revenue > 0
      ? clamp((rateRealizationPct / Math.max(1, policy.targetRateRealizationPct)) * 90)
      : 0;
  const pyramidScore = clamp((pyramidRatio / Math.max(0.1, policy.targetPyramidRatio)) * 90);
  const fresherScore = clamp(
    (fresherDensityPct / Math.max(1, policy.targetFresherDensityPct)) * 88
  );

  const w = policy.healthWeights;
  const totalW = w.sgm + w.hcUtil + w.bmi + w.rateRealization + w.pyramid + w.fresherDensity || 100;

  const levers: LeverScore[] = [
    {
      key: 'sgm',
      label: 'Gross Margin / SGM',
      weight: w.sgm,
      actualDisplay: `${sgmPct.toFixed(1)}%`,
      targetDisplay: `${targetSgmPct.toFixed(1)}%`,
      actualValue: sgmPct,
      targetValue: targetSgmPct,
      score: sgmScore,
      weightedContribution: (sgmScore * w.sgm) / totalW,
      responsibleOwner: ownerLabel,
    },
    {
      key: 'hcUtil',
      label: 'HC Utilization',
      weight: w.hcUtil,
      actualDisplay: `${hcUtilizationPct.toFixed(1)}%`,
      targetDisplay: `${policy.targetHcUtilizationPct.toFixed(1)}%`,
      actualValue: hcUtilizationPct,
      targetValue: policy.targetHcUtilizationPct,
      score: hcUtilScore,
      weightedContribution: (hcUtilScore * w.hcUtil) / totalW,
      responsibleOwner: ownerLabel,
    },
    {
      key: 'bmi',
      label: 'BMI (Bucket Mix)',
      weight: w.bmi,
      actualDisplay: bmi.toFixed(2),
      targetDisplay: policy.targetBmi.toFixed(2),
      actualValue: bmi,
      targetValue: policy.targetBmi,
      score: bmiScore,
      weightedContribution: (bmiScore * w.bmi) / totalW,
      responsibleOwner: 'Program Manager',
    },
    {
      key: 'rateRealization',
      label: 'Rate Realization',
      weight: w.rateRealization,
      actualDisplay: `${rateRealizationPct.toFixed(1)}%`,
      targetDisplay: `${policy.targetRateRealizationPct.toFixed(1)}%`,
      actualValue: rateRealizationPct,
      targetValue: policy.targetRateRealizationPct,
      score: rateScore,
      weightedContribution: (rateScore * w.rateRealization) / totalW,
      responsibleOwner: 'KAM / Account Mgr',
    },
    {
      key: 'pyramid',
      label: 'Pyramid Ratio',
      weight: w.pyramid,
      actualDisplay: `${pyramidRatio.toFixed(2)}x`,
      targetDisplay: `${policy.targetPyramidRatio.toFixed(2)}x`,
      actualValue: pyramidRatio,
      targetValue: policy.targetPyramidRatio,
      score: pyramidScore,
      weightedContribution: (pyramidScore * w.pyramid) / totalW,
      responsibleOwner: ownerLabel,
    },
    {
      key: 'fresherDensity',
      label: 'Fresher Density',
      weight: w.fresherDensity,
      actualDisplay: `${fresherDensityPct.toFixed(1)}%`,
      targetDisplay: `${policy.targetFresherDensityPct.toFixed(1)}%`,
      actualValue: fresherDensityPct,
      targetValue: policy.targetFresherDensityPct,
      score: fresherScore,
      weightedContribution: (fresherScore * w.fresherDensity) / totalW,
      responsibleOwner: 'Delivery Head',
    },
  ];

  const rawHealthScore = levers.reduce((acc, l) => acc + l.weightedContribution, 0);

  // BRD Margin Gate Rule: if SGM % breaches Margin Gate Floor, cap health score at Watch/At Risk boundary (62)
  const marginGateApplied = revenue > 0 && sgmPct < policy.marginGateFloorPct;
  const healthScore = marginGateApplied ? Math.min(rawHealthScore, 62) : rawHealthScore;

  let ragStatus: RAGStatus = 'Critical';
  if (healthScore >= policy.ragThresholds.onTrack) ragStatus = 'On Track';
  else if (healthScore >= policy.ragThresholds.watch) ragStatus = 'Watch';
  else if (healthScore >= policy.ragThresholds.atRisk) ragStatus = 'At Risk';
  else ragStatus = 'Critical';

  const weakestLever = [...levers].sort((a, b) => a.score - b.score)[0];

  return {
    revenue,
    directCost,
    grossMargin,
    sgmPct,
    sgmDeviation,
    costCeiling,
    bmi,
    pyramidRatio,
    fresherDensityPct,
    hcUtilizationPct,
    rateRealizationPct,
    revenuePerFte,
    gmPerFte,
    billedFte,
    bufferFte,
    totalFte,
    longTenureFte,
    rateCardPotentialRevenue,
    healthScore,
    rawHealthScore,
    marginGateApplied,
    ragStatus,
    weakestLever,
    levers,
    bucketBreakdown,
  };
}

export function computeProjectMetrics(
  project: ProjectRecord,
  fy: string,
  period: PeriodFilter,
  revenueRecords: QuarterRevenueRecord[],
  rateCards: CadreRateCard[],
  policy: KPIPolicyConfig,
  includePending = false
): ComputedMetrics {
  const qs = getQuartersForPeriod(period);
  const staffingList = qs.map((q) => project.staffing[q].buckets);
  const revenue = getApprovedRevenueForProjectPeriod(
    project.id,
    fy,
    period,
    revenueRecords,
    includePending
  );
  return computeMetricsFromInputs({
    revenue,
    targetSgmPct: project.targetSgmPct,
    quarterCount: qs.length,
    staffingList,
    rateCards,
    policy,
    ownerLabel: project.projectManager,
  });
}

export function aggregateProjectsMetrics(
  projects: ProjectRecord[],
  fy: string,
  period: PeriodFilter,
  revenueRecords: QuarterRevenueRecord[],
  rateCards: CadreRateCard[],
  policy: KPIPolicyConfig,
  includePending = false
): ComputedMetrics {
  if (projects.length === 0) {
    return computeMetricsFromInputs({
      revenue: 0,
      targetSgmPct: policy.targetSgmPct,
      quarterCount: 1,
      staffingList: [],
      rateCards,
      policy,
    });
  }

  const qs = getQuartersForPeriod(period);
  let totalRevenue = 0;
  const combinedQuarterStaffing: StaffingByBucket[] = [];

  for (const q of qs) {
    // Sum all projects' staffing for quarter q into one synthetic bucket map so avg FTE across quarters sums across projects!
    const qSum = {} as StaffingByBucket;
    for (const b of PROFITABILITY_BUCKETS) {
      qSum[b] = { billed: 0, buffer: 0, longTenure: 0 };
    }
    for (const prj of projects) {
      const st = prj.staffing[q].buckets;
      for (const b of PROFITABILITY_BUCKETS) {
        qSum[b].billed += st[b].billed;
        qSum[b].buffer += st[b].buffer;
        qSum[b].longTenure += st[b].longTenure;
      }
    }
    combinedQuarterStaffing.push(qSum);
  }

  let weightedTargetSgm = 0;
  for (const prj of projects) {
    const rev = getApprovedRevenueForProjectPeriod(prj.id, fy, period, revenueRecords, includePending);
    totalRevenue += rev;
    weightedTargetSgm += rev * prj.targetSgmPct;
  }

  const avgTargetSgm =
    totalRevenue > 0
      ? weightedTargetSgm / totalRevenue
      : projects.reduce((s, p) => s + p.targetSgmPct, 0) / projects.length;

  return computeMetricsFromInputs({
    revenue: totalRevenue,
    targetSgmPct: avgTargetSgm,
    quarterCount: qs.length,
    staffingList: combinedQuarterStaffing,
    rateCards,
    policy,
    ownerLabel: 'Delivery / BU Lead',
  });
}

export function formatCurrency(amount: number, masked = false): string {
  if (masked) return 'Restricted (PMO)';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  return `${sign}$${abs.toFixed(0)}`;
}

export function formatCurrencyExact(amount: number, masked = false): string {
  if (masked) return 'Restricted (PMO)';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
