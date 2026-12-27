export interface Position {
  id: number;
  name: string;
  departmentId: number;
  description: string | null;
}

export type PositionInput = Omit<Position, 'id'>;
