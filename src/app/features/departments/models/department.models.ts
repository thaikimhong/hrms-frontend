export interface Department {
  id: number;
  name: string;
  managerId: number | null;
}

export type DepartmentInput = Omit<Department, 'id'>;
