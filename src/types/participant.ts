export interface ParticipantLocation {
  city?: string;
  country: string;
  label: string;
}

export interface ParticipantLanguage {
  name: string;
  level?: string;
  raw: string;
}

export interface ParticipantLink {
  url: string;
  platform:
    | 'YouTube'
    | 'Vimeo'
    | 'Spotlight'
    | 'Filmmakers'
    | 'e-TALENTA'
    | 'IMDb'
    | 'LinkedIn'
    | 'Google Drive'
    | 'Yandex Disk'
    | 'Portfolio';
  label?: string;
  embedUrl?: string;
  isPrimary?: boolean;
}

export interface ParticipantPhoto {
  id: string;
  url: string;
  fallbackUrl: string;
  driveUrl: string;
}

export interface ParticipantProject {
  title: string;
  role?: string;
  year?: string;
}

export interface RepresentativeInfo {
  name?: string;
  contact?: string;
}

export interface Participant {
  id: string;
  slug: string;
  name: string;
  professions: string[];
  specialization: string;
  mediaSectionTitle: 'Showreel' | 'Portfolio / Selected work';
  locations: ParticipantLocation[];
  countries: string[];
  languages: ParticipantLanguage[];
  languageNames: string[];
  education: string[];
  awards: string[];
  skills: string[];
  projects: ParticipantProject[];
  bio?: string;
  links: ParticipantLink[];
  photos: ParticipantPhoto[];
  contactEmail?: string;
  representative?: RepresentativeInfo;
}
