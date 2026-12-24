// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AppEvent, JsonStore } from '../common/json-store';
import { CreateEventDto } from './dto/create-event.dto';

const MAX_EVENTS = 20000;
const MAX_BATCH = 100;

const round = (value: number, digits = 3) => Math.round(value * 10 ** digits) / 10 ** digits;
const median = (values: number[]) => {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

@Injectable()
export class EventsService {
  constructor(private readonly store: JsonStore) {}

  createMany(dtos: CreateEventDto[]) {
    if (!dtos.length || dtos.length > MAX_BATCH) throw new BadRequestException(`Gửi từ 1 đến ${MAX_BATCH} sự kiện mỗi lần`);
    const db = this.store.read();
    const now = new Date().toISOString();
    const items: AppEvent[] = dtos.map(dto => ({
      id: randomUUID(), deviceId: dto.deviceId, name: dto.name, props: dto.props, ts: dto.ts ?? now, receivedAt: now,
    }));
    db.events.push(...items);
    if (db.events.length > MAX_EVENTS) db.events.splice(0, db.events.length - MAX_EVENTS);
    this.store.write(db);
    return { accepted: items.length };
  }

  /** Tổng hợp chỉ số phục vụ phần Monitoring & Usage Metrics của báo cáo. */
  metrics(since?: string) {
    const from = since ? Date.parse(since) : 0;
    const events = this.store.read().events.filter(e => Date.parse(e.ts) >= from);
    const count = (name: string) => events.filter(e => e.name === name).length;
    const devices = new Set(events.map(e => e.deviceId));
    const daysByDevice = new Map<string, Set<string>>();
    for (const e of events) {
      const days = daysByDevice.get(e.deviceId) ?? new Set<string>();
      days.add(e.ts.slice(0, 10));
      daysByDevice.set(e.deviceId, days);
    }
    const returning = [...daysByDevice.values()].filter(d => d.size > 1).length;
    const scans = count('scan_started');
    const recognized = count('recognition_success');
    const failed = count('recognition_failed') + count('recognition_unsupported');
    const saved = count('flashcard_saved');
    const durations = events
      .filter(e => e.name === 'flashcard_saved' && typeof e.props?.durationMs === 'number')
      .map(e => e.props!.durationMs as number);
    const recognitionMs = events
      .filter(e => e.name === 'recognition_success' && typeof e.props?.latencyMs === 'number')
      .map(e => e.props!.latencyMs as number);
    const byName: Record<string, number> = {};
    for (const e of events) byName[e.name] = (byName[e.name] ?? 0) + 1;
    return {
      since: since ?? null,
      totalEvents: events.length,
      activeDevices: devices.size,
      returningDevices: returning,
      interaction: {
        scans,
        recognitionSuccessRate: scans ? round(recognized / scans) : null,
        taskCompletionRate: scans ? round(saved / scans) : null,
        flashcardsSaved: saved,
        medianCreationTimeMs: median(durations),
        reviewSessionsStarted: count('review_started'),
        reviewSessionsCompleted: count('review_completed'),
      },
      reliability: {
        recognitionFailures: failed,
        cameraPermissionDenied: count('camera_permission_denied'),
        syncFailures: count('sync_failed'),
        apiErrors: count('api_error'),
        appErrors: count('app_error'),
        medianRecognitionLatencyMs: median(recognitionMs),
      },
      byName,
    };
  }
}
