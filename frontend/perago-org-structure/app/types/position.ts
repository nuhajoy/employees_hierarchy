export interface Position {
  id: string; // UUID string
  name: string;
  description?: string;
  parent?: {
    id: string;
    name: string;
  } | null;
  children?: Position[];
}
