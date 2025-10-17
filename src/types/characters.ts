export interface CharacterInfo {
  inventory: string; 
  position: string; 
  job_grade: number;
  skin: string;
  money: number;
  bank: number;
  loadout: string;
  job: string; 
}

export interface Character {
  id: number;
  firstname: string;
  lastname: string;
  money: number;
  vehicles: number;
  charInfo: CharacterInfo;
}

export interface Char {
  id: number;
  firstname: string;
  lastname: string;
}
