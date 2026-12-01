import type {
  IHeroContentRepository,
  RitualChapterDTO,
} from '../../../contracts/hero-scrollytelling.contract';
import ritualRaw from '../../../data/ritual.json';

export interface HeroVideoDTO {
  webm: string;
  mp4: string;
  poster: string;
  alt: string;
}

export interface HeroCopyDTO {
  badge: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  scrollHint: string;
  stageLabel: string;
}

export interface RitualHeaderDTO {
  eyebrow: string;
  title: string;
  subtitle: string;
  nextCtaLabel: string;
  nextCtaHref: string;
}

export interface HeroPageContent {
  heroVideo: HeroVideoDTO;
  hero: HeroCopyDTO;
  ritualHeader: RitualHeaderDTO;
  chapters: RitualChapterDTO[];
}

const DEFAULT_HERO: HeroCopyDTO = {
  badge: 'El Rey de los Churros ® Chile',
  headline: 'Crujientes por fuera, tibios por dentro.',
  description: 'Churros españoles recién fritos con azúcar flor y churros grandes rellenos con manjar o Nutella en nuestros 4 carros.',
  primaryCta: { label: 'Ubicar los 4 carros', href: '#radar-carros' },
  secondaryCta: { label: 'Cotizar evento', href: '#pedidos-eventos' },
  scrollHint: 'Desliza y descubre el ritual',
  stageLabel: 'Churro 3D interactivo · Gira o elige versión',
};

const DEFAULT_RITUAL_HEADER: RitualHeaderDTO = {
  eyebrow: 'Scrollytelling en 3 tiempos',
  title: 'El Ritual del Churro',
  subtitle: 'Tres pasos desde la masa recién frita hasta el azúcar flor o relleno con manjar y Nutella.',
  nextCtaLabel: 'Explorar vitrina de sabores',
  nextCtaHref: '#sabores',
};

const sanitizeText = (value: unknown, fallback = ''): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;

class JsonHeroContentRepository implements IHeroContentRepository {
  async getChapters(): Promise<RitualChapterDTO[]> {
    const rawChapters = Array.isArray(ritualRaw.chapters) ? ritualRaw.chapters : [];
    return rawChapters.map((item, idx) => ({
      id: sanitizeText(item.id, `capitulo-${idx + 1}`),
      step: sanitizeText(item.step, String(idx + 1).padStart(2, '0')),
      title: sanitizeText(item.title, `Paso ${idx + 1}`),
      description: sanitizeText(item.description),
      videoWebm: sanitizeText(item.videoWebm),
      videoMp4: sanitizeText(item.videoMp4),
      posterWebp: sanitizeText(item.posterWebp, '/posters/hero-churros.webp'),
    }));
  }

  async getPageContent(): Promise<HeroPageContent> {
    const chapters = await this.getChapters();
    const rawVideo = ritualRaw.heroVideo ?? ({} as Partial<HeroVideoDTO>);
    const rawHero: Partial<HeroCopyDTO> = (ritualRaw as Partial<HeroPageContent>).hero ?? {};
    const rawHeader: Partial<RitualHeaderDTO> = (ritualRaw as Partial<HeroPageContent>).ritualHeader ?? {};

    return {
      heroVideo: {
        webm: sanitizeText(rawVideo.webm),
        mp4: sanitizeText(rawVideo.mp4),
        poster: sanitizeText(rawVideo.poster, '/posters/hero-churros.webp'),
        alt: sanitizeText(rawVideo.alt, 'Churros recién fritos y dorados'),
      },
      hero: {
        ...DEFAULT_HERO,
        ...rawHero,
        primaryCta: rawHero.primaryCta ?? DEFAULT_HERO.primaryCta,
        secondaryCta: rawHero.secondaryCta ?? DEFAULT_HERO.secondaryCta,
      },
      ritualHeader: {
        ...DEFAULT_RITUAL_HEADER,
        ...rawHeader,
      },
      chapters,
    };
  }
}

export const ritualRepository = new JsonHeroContentRepository();
