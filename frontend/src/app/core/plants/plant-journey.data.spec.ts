import {
  buildAutoCalendarEvents,
  buildPlantDailyNotification,
  buildPlantDailyTasks,
  computePlantAgeDays,
  computePlantStages,
  findPlantTemplate,
  PLANT_TEMPLATES,
  type PlantRecord
} from './plant-journey.data';
import { buildPlantWeatherAlerts, getStageInstructionDetail } from './plant-stage-instructions';
import type { PlantWeatherDetail } from '../weather/weather.service';

function makePlant(overrides: Partial<PlantRecord> = {}): PlantRecord {
  return {
    id: 101,
    cropKey: 'cotton',
    name: 'Cotton',
    photoUrl: '/assets/images/crop-cotton.jpg',
    category: 'fiber',
    farmName: 'North Farm',
    landArea: 2.5,
    areaUnit: 'એકર',
    sowingDate: '2026-11-02',
    plantingMethod: 'Line Sowing',
    soilType: 'Black Soil',
    irrigationType: 'Drip',
    village: 'Gondal',
    district: 'Rajkot',
    state: 'Gujarat',
    expectedHarvestDate: '2027-04-16',
    cycleDays: 165,
    healthStatus: 'healthy',
    photos: [],
    completedTaskKeys: {},
    calendarEvents: [],
    diseaseHistory: [],
    ...overrides
  };
}

describe('plant journey helpers', () => {
  it('computes age in local days and returns 14 crop templates with 10 stages each', () => {
    expect(computePlantAgeDays('2026-11-02', new Date(2026, 10, 30, 12))).toBe(29);
    expect(PLANT_TEMPLATES.length).toBe(14);
    for (const template of PLANT_TEMPLATES) {
      expect(template.stages.length).toBe(10);
    }
  });

  it('builds crop-specific completed, current, and upcoming stages', () => {
    const cotton = makePlant({ cropKey: 'cotton', name: 'Cotton', cycleDays: 165, sowingDate: '2026-10-01' });
    const tomato = makePlant({ cropKey: 'tomato', name: 'Tomato', cycleDays: 95, sowingDate: '2026-10-01' });

    const cottonStages = computePlantStages(cotton, new Date(2026, 10, 30, 12));
    const tomatoStages = computePlantStages(tomato, new Date(2026, 10, 30, 12));

    expect(cottonStages.some(s => s.status === 'completed')).toBeTrue();
    expect(cottonStages.filter(s => s.status === 'current').length).toBe(1);
    expect(cottonStages.some(s => s.status === 'upcoming')).toBeTrue();
    expect(cottonStages[5].description.en).not.toBe(tomatoStages[5].description.en);
    expect(findPlantTemplate('કપાસ').key).toBe('cotton');
  });

  it('generates distinct personalized daily notifications and weather-aware tasks per crop', () => {
    const cotton = makePlant({ cropKey: 'cotton', name: 'Cotton' });
    const tomato = makePlant({ cropKey: 'tomato', name: 'Tomato', cycleDays: 95 });
    const groundnut = makePlant({ cropKey: 'groundnut', name: 'Groundnut', cycleDays: 115 });

    const rainyWeather: PlantWeatherDetail = {
      locationLabel: 'Gondal',
      localTime: '2026-11-30T12:00',
      temperature: 29,
      feelsLike: 31,
      tempMin: 22,
      tempMax: 32,
      humidity: 82,
      cloudCover: 75,
      windSpeed: 18,
      windDirection: 180,
      weatherCode: 61,
      rainProbability: 70,
      sunrise: '2026-11-30T06:50',
      sunset: '2026-11-30T17:55',
      daily: []
    };

    const nCotton = buildPlantDailyNotification(cotton, 'en', null, [], '2026-11-30');
    const nTomato = buildPlantDailyNotification(tomato, 'en', null, [], '2026-11-30');
    const nGroundnut = buildPlantDailyNotification(groundnut, 'en', null, [], '2026-11-30');

    expect(nCotton.message).not.toBe(nTomato.message);
    expect(nTomato.message).not.toBe(nGroundnut.message);

    const rainyTasks = buildPlantDailyTasks(cotton, 'en', rainyWeather, ['morning_pest']);
    expect(rainyTasks.find(t => t.key === 'morning_pest')?.completed).toBeTrue();
    expect(rainyTasks.find(t => t.key === 'morning_moisture')?.title).toContain('Hold irrigation');
  });

  it('generates auto calendar milestones starting from sowing date', () => {
    const cotton = makePlant();
    const events = buildAutoCalendarEvents(cotton, 'en');
    expect(events.length).toBe(6);
    expect(events[0].date).toBe('2026-11-02');
    expect(events[events.length - 1].date).toBe('2027-04-16');
  });

  it('builds crop-specific 15-point stage instructions, Gujarati voice script, and live weather alerts for Tomato, Wheat, Cotton & Onion', () => {
    const tomato = makePlant({ cropKey: 'tomato', name: 'ટામેટા', cycleDays: 90, sowingDate: '2026-11-01' });
    const wheat = makePlant({ cropKey: 'wheat', name: 'ઘઉં', cycleDays: 120, sowingDate: '2026-11-10' });
    const onion = makePlant({ cropKey: 'onion', name: 'ડુંગળી', cycleDays: 115, sowingDate: '2026-11-15' });

    const tomatoStages = computePlantStages(tomato, new Date(2026, 10, 25, 12));
    const wheatStages = computePlantStages(wheat, new Date(2026, 10, 25, 12));
    const onionStages = computePlantStages(onion, new Date(2026, 10, 25, 12));

    expect(tomatoStages.length).toBe(10);
    expect(wheatStages.length).toBe(10);
    expect(onionStages.length).toBe(10);

    const tomatoDetail = getStageInstructionDetail(tomato, tomatoStages[2], tomatoStages[3], 'gu');
    const wheatDetail = getStageInstructionDetail(wheat, wheatStages[2], wheatStages[3], 'gu');
    expect(tomatoDetail.steps.length).toBeGreaterThanOrEqual(4);
    expect(tomatoDetail.voiceScript[0]).toContain('નમસ્તે ખેડૂત મિત્ર');
    expect(tomatoDetail.whatFarmerNeedsToDo).not.toBe(wheatDetail.whatFarmerNeedsToDo);

    const hotWindyRainy: PlantWeatherDetail = {
      locationLabel: 'Rajkot',
      localTime: '2026-11-30T12:00',
      temperature: 38,
      feelsLike: 40,
      tempMin: 25,
      tempMax: 39,
      rainProbability: 65,
      humidity: 85,
      windSpeed: 20,
      windDirection: 220,
      cloudCover: 60,
      weatherCode: 61,
      sunrise: '06:50',
      sunset: '17:55',
      daily: [{ date: '2026-11-30', tempMax: 39, tempMin: 25, rainProbability: 65, precipitationMm: 8, weatherCode: 61 }]
    };

    const alerts = buildPlantWeatherAlerts(tomato, hotWindyRainy, 'gu');
    expect(alerts.some(a => a.kind === 'rain')).toBeTrue();
    expect(alerts.some(a => a.kind === 'heat')).toBeTrue();
    expect(alerts.some(a => a.kind === 'wind')).toBeTrue();
    expect(buildPlantWeatherAlerts(tomato, null, 'gu').length).toBe(0);
  });
});
