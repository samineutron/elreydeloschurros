export interface RitualChapterDTO {
  id: string;
  step: string;
  title: string;
  description: string;
  videoWebm: string;
  videoMp4: string;
  posterWebp: string;
}

export interface IHeroContentRepository {
  getChapters(): Promise<RitualChapterDTO[]>;
}
