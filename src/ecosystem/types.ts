export interface EcosystemPage {
  id: string;
  label: string;
  route: string;
  mirrorFile: string | null;
  sourceUrl: string | null;
}

export interface EcosystemSection {
  id: 'lab' | 'platform' | 'catalog';
  title: string;
  description: string;
  pages: EcosystemPage[];
}

export interface EcosystemManifest {
  generatedAt: string;
  sections: EcosystemSection[];
}