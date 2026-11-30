import { buildStructuredPlantScanReport, computeMetricsFromRgba, type PhotoPixelMetrics } from './plant-photo-scanner';

describe('plant photo scanner helpers', () => {
  it('detects unclear dark images and refuses to invent any disease', () => {
    const darkRgba = new Uint8ClampedArray(16 * 4);
    for (let i = 0; i < darkRgba.length; i += 4) {
      darkRgba[i] = 12;
      darkRgba[i + 1] = 14;
      darkRgba[i + 2] = 10;
      darkRgba[i + 3] = 255;
    }

    const metrics = computeMetricsFromRgba(darkRgba, 640, 480);
    expect(metrics.isUnclear).toBeTrue();

    const report = buildStructuredPlantScanReport({
      cropName: 'ટામેટા',
      symptoms: '',
      metrics,
      lang: 'gu'
    });

    expect(report.status).toBe('unclear');
    expect(report.statusLabel).toContain('ફરી અપલોડ');
    expect(report.stepByStepActions.length).toBeGreaterThanOrEqual(3);
  });

  it('clearly reports Healthy in Gujarati when green foliage dominates without symptoms', () => {
    const healthyMetrics: PhotoPixelMetrics = {
      width: 800,
      height: 600,
      avgBrightness: 118,
      contrastScore: 95,
      greenRatio: 0.72,
      yellowRatio: 0.03,
      brownRatio: 0.02,
      isUnclear: false
    };

    const report = buildStructuredPlantScanReport({
      cropName: 'કપાસ',
      knownStageName: 'વાનસ્પતિક વૃદ્ધિ',
      knownAgeDays: 34,
      symptoms: '',
      metrics: healthyMetrics,
      lang: 'gu'
    });

    expect(report.status).toBe('healthy');
    expect(report.healthySummary).toContain('Plant is Healthy');
    expect(report.healthySummary).toContain('છોડ તંદુરસ્ત');
    expect(report.cropAndStage).toContain('કપાસ');
    expect(report.dailyMonitoring.length).toBeGreaterThanOrEqual(2);
  });

  it('provides 7-section Gujarati attention guidance when yellowing/spots or symptoms are present', () => {
    const stressedMetrics: PhotoPixelMetrics = {
      width: 800,
      height: 600,
      avgBrightness: 132,
      contrastScore: 110,
      greenRatio: 0.35,
      yellowRatio: 0.25,
      brownRatio: 0.16,
      isUnclear: false
    };

    const report = buildStructuredPlantScanReport({
      cropName: 'ટામેટા',
      symptoms: 'નીચેના પાન પર પીળાશ અને ભૂરા ટપકાં દેખાય છે.',
      metrics: stressedMetrics,
      lang: 'gu'
    });

    expect(report.status).toBe('attention');
    expect(report.problemDetection).toContain('પીળાશ');
    expect(report.causeAndSolution).toContain('KVK');
    expect(report.stepByStepActions.length).toBeGreaterThanOrEqual(4);
    expect(report.dailyMonitoring.length).toBeGreaterThanOrEqual(2);
  });
});
