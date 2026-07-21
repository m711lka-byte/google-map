export interface Venue {
  id: string;
  name: string;
  nameAr: string;
  categoryAr: string;
  liveCrowd: number; // Percentage 0 to 100
  historicalBusy: number[]; // 24 numbers representing busy-ness at hours
  isOpen: boolean;
}

export interface Neighborhood {
  id: string;
  name: string;
  nameAr: string;
  coordinates: { x: number; y: number }; // Percentage offsets for visual map
  venues: Venue[];
}

export interface ExtensionFile {
  name: string;
  path: string;
  language: string;
  content: string;
}
