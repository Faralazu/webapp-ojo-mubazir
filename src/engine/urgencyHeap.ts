import type { SurplusBatch } from '../types/domain';
import { FOOD_CATEGORY_PROFILES } from './nutritionEstimator';

export interface HeapEntry<T> {
  key: number;
  value: T;
}

/**
 * Binary Min-Heap murni (O(log n) push & pop) untuk memprioritaskan
 * penyelamatan batch pangan dengan key terendah (paling mendesak) lebih dulu.
 */
export class UrgencyMinHeap<T> {
  private heap: HeapEntry<T>[] = [];

  get size(): number {
    return this.heap.length;
  }

  peek(): HeapEntry<T> | undefined {
    return this.heap[0];
  }

  push(key: number, value: T): void {
    this.heap.push({ key, value });
    this.bubbleUp(this.heap.length - 1);
  }

  pop(): HeapEntry<T> | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return min;
  }

  toSortedArray(): HeapEntry<T>[] {
    const clone = new UrgencyMinHeap<T>();
    clone.heap = [...this.heap];
    const out: HeapEntry<T>[] = [];
    while (clone.size > 0) {
      const next = clone.pop();
      if (next) out.push(next);
    }
    return out;
  }

  private bubbleUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this.heap[idx].key >= this.heap[parentIdx].key) break;
      [this.heap[idx], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[idx]];
      idx = parentIdx;
    }
  }

  private sinkDown(index: number): void {
    let idx = index;
    const len = this.heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (left < len && this.heap[left].key < this.heap[smallest].key) {
        smallest = left;
      }
      if (right < len && this.heap[right].key < this.heap[smallest].key) {
        smallest = right;
      }
      if (smallest === idx) break;
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }
}

/**
 * Menghitung HeapKey (semakin kecil = semakin mendesak diproses):
 * TTL menit dibagi bobot risiko kategori pangan dan kepadatan gizi.
 */
export function computeUrgencyHeapKey(batch: SurplusBatch, now: number): number {
  const remainingMinutes = Math.max(1, (batch.expiresAt - now) / 60_000);
  const profile = FOOD_CATEGORY_PROFILES[batch.category];
  const nutritionBoost = 1 + Math.min(0.4, batch.proteinGrams / 1200);
  return Number((remainingMinutes / (profile.riskMultiplier * nutritionBoost)).toFixed(3));
}
