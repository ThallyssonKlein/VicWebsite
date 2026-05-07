import type { Timestamp } from 'firebase/firestore';

export interface NameDocument {
  id: string;
  name: string;
  votes: number;
  createdAt: Timestamp;
}
