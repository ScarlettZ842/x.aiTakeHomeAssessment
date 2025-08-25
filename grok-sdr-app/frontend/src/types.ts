export interface Lead {
  _id?: string;
  name: string;
  position: string;
  company: string;
  stage?: string;
  score?: number;
  weights?: Weights;
}

export interface Weights {
  length: number;
  personalization: number;
  safety_pii: number;
}

export interface Interaction {
  role: string;
  content: string;
  createdAt: string;
}

export interface EvalResult {
  dimension: string;
  score: number;
  notes: string;
}
