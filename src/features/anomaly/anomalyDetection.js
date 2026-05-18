const marginBaselines = {
  "SI Connectivity (AM)": { mean: 18.5, stdDev: 4.2, samples: 47 },
  "Audio Visual (A/V)": { mean: 24.1, stdDev: 5.8, samples: 38 },
  "SI Audio Visual": { mean: 22.3, stdDev: 6.1, samples: 29 },
  "Data & Security · Cyber Security": { mean: 16.8, stdDev: 3.9, samples: 22 },
  "Communication · Zoom Phone": { mean: 28.4, stdDev: 5.2, samples: 31 },
  "Communication · UC": { mean: 26.7, stdDev: 6.0, samples: 25 },
  "Zound & Workplace": { mean: 25.2, stdDev: 5.5, samples: 18 },
  "SI Government": { mean: 12.5, stdDev: 3.8, samples: 14 },
};

export function detectMarginAnomaly(estimation) {
  const baseline = marginBaselines[estimation.serviceType];
  if (!baseline) return null;

  const zScore = (estimation.margin - baseline.mean) / baseline.stdDev;
  let severity = "normal";
  let message = `Margin ${estimation.margin.toFixed(1)}% สอดคล้องกับ baseline`;

  if (zScore < -2) {
    severity = "severe";
    message = `Margin ต่ำกว่าค่าเฉลี่ยมาก (z = ${zScore.toFixed(2)}) ตรวจสอบ Cost / Discount`;
  } else if (zScore < -1.2) {
    severity = "mild";
    message = `Margin ต่ำกว่าปกติ (z = ${zScore.toFixed(2)}) สำหรับ ${estimation.serviceType}`;
  } else if (zScore > 2.5) {
    severity = "mild";
    message = `Margin สูงผิดปกติ (z = ${zScore.toFixed(2)}) ตรวจสอบความถูกต้องของ Cost`;
  }

  return {
    severity,
    zScore,
    baselineMean: baseline.mean,
    baselineStdDev: baseline.stdDev,
    samples: baseline.samples,
    message,
  };
}
