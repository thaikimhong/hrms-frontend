export interface HolidayGroupInput {
  name: string;
  year: number;
  description: string | null;
}

export interface HolidayGroup extends HolidayGroupInput {
  id: number;
}
