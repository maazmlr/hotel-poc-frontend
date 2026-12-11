import "server-only";

import { djangoGet, djangoGetAll, DjangoError } from "@/lib/api/django";
import type { ApiRoom, ApiRoomType } from "@/types/api";

export async function getRoomTypes(): Promise<ApiRoomType[]> {
  return djangoGetAll<ApiRoomType>("/api/room-types/");
}

/** Returns null when Django answers 404 for the id. */
export async function getRoomType(id: string): Promise<ApiRoomType | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    return await djangoGet<ApiRoomType>(`/api/room-types/${id}/`);
  } catch (error) {
    if (error instanceof DjangoError && error.status === 404) return null;
    throw error;
  }
}

export async function getRooms(): Promise<ApiRoom[]> {
  return djangoGetAll<ApiRoom>("/api/rooms/");
}

/**
 * Lowest `price_per_night` per room-type id, for display only ("From PKR X").
 * Includes every room regardless of `status`; a per-type `min_price` from
 * Django would be preferred (req-api.md API-003).
 * Never used for booking totals.
 */
export function lowestRateByType(rooms: ApiRoom[]): Map<number, number> {
  const rates = new Map<number, number>();
  for (const room of rooms) {
    const price = Number(room.price_per_night);
    if (!Number.isFinite(price)) continue;
    const current = rates.get(room.room_type);
    if (current === undefined || price < current) {
      rates.set(room.room_type, price);
    }
  }
  return rates;
}

export interface RoomCatalogItem {
  type: ApiRoomType;
  /** Lowest nightly rate across this type's rooms; null if none returned. */
  fromRate: number | null;
}

/** Room types plus display-only "from" rates. Rate failure degrades gracefully. */
export async function getRoomCatalog(): Promise<RoomCatalogItem[]> {
  const [types, rooms] = await Promise.all([
    getRoomTypes(),
    getRooms().catch(() => [] as ApiRoom[]),
  ]);
  const rates = lowestRateByType(rooms);
  return types
    .map((type) => ({ type, fromRate: rates.get(type.id) ?? null }))
    .sort(
      (a, b) =>
        (a.fromRate ?? Number.POSITIVE_INFINITY) -
        (b.fromRate ?? Number.POSITIVE_INFINITY),
    );
}

export async function getRoomCatalogItem(
  id: string,
): Promise<RoomCatalogItem | null> {
  const [type, rooms] = await Promise.all([
    getRoomType(id),
    getRooms().catch(() => [] as ApiRoom[]),
  ]);
  if (!type) return null;
  return { type, fromRate: lowestRateByType(rooms).get(type.id) ?? null };
}
