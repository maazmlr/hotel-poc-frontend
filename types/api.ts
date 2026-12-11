/**
 * Types for Django REST responses. Fields are limited to what was verified
 * against the backend serializers (rooms/serializers.py) and live responses.
 */

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiRoomType {
  id: number;
  name: string;
  name_display: string;
  description: string;
  bed_configuration: string;
  has_private_bathroom: boolean;
  /** Comma-separated string, e.g. "WiFi, AC, Smart TV". */
  amenities: string;
  min_capacity: number;
  max_capacity: number;
  /** Display string such as "1-2". */
  capacity: string;
}

export interface ApiRoom {
  id: number;
  room_number: string;
  /** Room type id. */
  room_type: number;
  room_type_name: string;
  room_type_label: string;
  floor: number;
  /** Decimal string, e.g. "5000.00". */
  price_per_night: string;
  status: string;
}
