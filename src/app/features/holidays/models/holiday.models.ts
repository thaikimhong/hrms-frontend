export interface HolidayInput {
  holidayGroupId: number;
  name: string;
  fromDate: string;
  toDate: string;
  description: string | null;
}

export interface Holiday extends HolidayInput {
  id: number;
  /** Calendar days, weekends included. Set by the server. */
  numberOfDays: number;
  createdAt: string;
  updatedAt: string;
}
