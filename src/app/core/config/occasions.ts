export interface Occasion {
  /** Identifiant partagé avec l'API (src/common/occasions.ts) et adresse /occasions/:slug. */
  slug: string;
  label: string;
  /** Suite de « Cadeaux… » dans les titres : « de Saint-Valentin ». */
  title: string;
  slogan: string;
  description: string;
  image: string;
}

export const OCCASIONS: Occasion[] = [
  {
    slug: 'saint-valentin', label: 'Saint-Valentin', title: 'Cadeaux de Saint-Valentin',
    slogan: 'Dites « je t\'aime » avec élégance',
    description: 'Coffrets, parfums, bijoux et chocolats pour surprendre la personne que vous aimez, à commander en ligne à Douala.',
    image: 'assets/gifts/saint-valentin.jpg',
  },
  {
    slug: 'anniversaire', label: 'Anniversaire', title: 'Cadeaux d\'anniversaire',
    slogan: 'Un an de plus, mille sourires',
    description: 'Des idées de cadeaux d\'anniversaire pour elle, pour lui et pour les enfants : coffrets, combos, parfums et friandises.',
    image: 'assets/gifts/anniversaire.jpg',
  },
  {
    slug: 'mariage', label: 'Mariage', title: 'Cadeaux de mariage',
    slogan: 'Pour célébrer le plus beau des « oui »',
    description: 'Tableaux aux prénoms des mariés, duos de coffrets et de parfums : des cadeaux de mariage que le couple gardera longtemps.',
    image: 'assets/gifts/mariage.jpg',
  },
  {
    slug: 'naissance', label: 'Naissance', title: 'Cadeaux de naissance',
    slogan: 'Bienvenue au plus petit des bonheurs',
    description: 'Coffrets naissance et cadres au prénom de bébé pour féliciter les jeunes parents avec tendresse.',
    image: 'assets/gifts/naissance.jpg',
  },
  {
    slug: 'fete-des-meres', label: 'Fête des mères', title: 'Cadeaux pour la fête des mères',
    slogan: 'Pour celle qui donne sans compter',
    description: 'Combos bien-être, parfums, babouches et bijoux : de quoi dire merci à maman avec un cadeau choisi pour elle.',
    image: 'assets/gifts/fete-des-meres.jpg',
  },
  {
    slug: 'fetes', label: 'Noël & fêtes', title: 'Cadeaux de Noël et de fin d\'année',
    slogan: 'La magie des fêtes, joliment emballée',
    description: 'Chocolats, coffrets et accessoires à glisser sous le sapin ou à offrir pour bien finir l\'année.',
    image: 'assets/gifts/fetes.jpg',
  },
];

export function findOccasion(slug: string | null): Occasion | null {
  return OCCASIONS.find((o) => o.slug === slug) ?? null;
}
