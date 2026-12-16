import fs from 'node:fs';
import path from 'node:path';

const DOWNLOADS_DIR =
  'C:/Users/malys/.gemini/antigravity/brain/ca550a82-7352-4dc0-99f7-6d3be068a497/browser_sandbox/downloads';
const PROJECT_DIR = 'c:/Users/malys/OneDrive/Desktop/CastingBridge-Catalog-Demo';
const PUBLIC_PHOTOS_DIR = path.join(PROJECT_DIR, 'public', 'photos');
const PARTICIPANTS_JSON = path.join(PROJECT_DIR, 'src', 'data', 'participants.json');

const MAPPING = [
  // Primary (index 1) for all 27 participants
  { id: '1eg_aU_jjRRsTz0-Gmq2yLCtveUEqiL9W', slug: 'daria-zueva', index: 1, filename: 'IMG_5510_-_Daria_Zueva.jpeg' },
  { id: '1-WdTu5SxPglIv5L1VbL67TE6Zqh5m-_4', slug: 'anna-pisareva', index: 1, filename: 'IMG_7436_-_.jpg' },
  { id: '1R2SvYdwHFXcyvA1BC0Evlbt9YkQ5T6tV', slug: 'vera-shpak', index: 1, filename: 'IMG_8541_-_Vera_Shpak.jpeg' },
  { id: '1_F-jKk3euMjOvTcI9NuAsfDgv7RC1RxF', slug: 'sasha-alexandra', index: 1, filename: 'MariaMadisonPhotography-sasha-17_-_Alexandra_Nalba.jpg' },
  { id: '1wgWMyxcR0UQJ6hIfZYsNK_YvIwBq9FiU', slug: 'alexander-malakhov', index: 1, filename: 'image-14-11-24-07-35-2_-_.jpeg' },
  { id: '15U9sEEHFx6ePUwgmGcB3o52jh3YgUXbQ', slug: 'myroslava-mordovets', index: 1, filename: 'IMG_6268_-_Myroslava_Mordovets.JPG' },
  { id: '17k7b7tnD1UWyTfUwBM4vhn7v4jh5Z1GC', slug: 'ugne-zavi', index: 1, filename: '2CE417E1-6C85-4AC2-9F48-C23A60AB116B_-_Ugne_Zavistauskaite.jpeg' },
  { id: '1j7hoowabzPejli0i8DY498F4j2Db3z18', slug: 'stanislav-kolodub', index: 1, filename: 'IMG_9047_-_Stanislav_Kolodub.jpeg' },
  { id: '1UENLIO6xfqdXmjr62-E19cnQ8fPFq97B', slug: 'yulia-graut', index: 1, filename: 'Yulia_Graut_-_Yulia_Graut.jpg' },
  { id: '1-Br12_dVm23OBUAtI9hLTwbK01azMMgV', slug: 'alexey-mironov', index: 1, filename: 'P10808191_-_Alexey_Mironov.jpg' },
  { id: '1VuXSZ2EY_B2kv_w80U64oSpXZtoCgrSq', slug: 'maria-tropnikova', index: 1, filename: '1249570Maria_Tropnika6249_-_Maria_T.jpg' },
  { id: '1uP9gv68pZg_gnu8qxgth0tRozvYHK2D0', slug: 'margo-adaeva', index: 1, filename: 'IMG_9961_-_Margo_Adaeva.jpeg' },
  { id: '1Kyf6owR-ljnyj6A8OQz-qaAT5z8Je_zO', slug: 'ania-nova', index: 1, filename: 'Ania_Nova_3_-_Ania_Nova.jpg' },
  { id: '1nT-3uyupN_ZI7fPcgFev8PHZ3dbDdrG9', slug: 'vasilisa-denisova', index: 1, filename: 'IMAGE_2026-07-01_14_58_42_-_Vasilisa_Denisova.jpg' },
  { id: '1vI5GzNjkNEsMf6TeUl3edk6tBMuvUEAU', slug: 'alexandra-sokolovskaya', index: 1, filename: '755A0688_-_Alexa_S.jpg' },
  { id: '16waW6iOY8hXA_UgDrcEmLKfocxMnkZef', slug: 'margarita-zhukova', index: 1, filename: 'DSC01561_-_Rita.jpeg' },
  { id: '1ZyQnFkQrzqTM0UHz0ID3MiBlvTdLptnq', slug: 'lev-levermore', index: 1, filename: 'Lev_Levermore_1_by_Ruth_Crafer_-_Lev_Levermore.jpeg' },
  { id: '1J4QwfWuCR_dLZxQvf5ftNG-6k5lBgou6', slug: 'milana-novokmet', index: 1, filename: 'IMG_2187_-_Milana_Novokmet.jpeg' },
  { id: '1zS8KbqwMAlVCoGySVWOiquCPFvK_awkq', slug: 'elvira-sinelnik', index: 1, filename: 'IMG_5478_-_Elvira_Sinelnik.webp' },
  { id: '1TK0AysFjq9VMYEB-WXbZrxkqN5zvob9F', slug: 'daria-marusova', index: 1, filename: 'IMG_4881_-_.jpeg' },
  { id: '1VkOUlKrEEw8ateKcYvvGzlYyKr9Z_0Kz', slug: 'mike-sokolovsky-mikhail-sokolovskiy', index: 1, filename: '687351481_1570367468432001_4599135394126514746_n_-_.jpg' },
  { id: '1LlA4EiRoMltvuwW42i0Wxz-7JaozepLa', slug: 'egor-morozov', index: 1, filename: 'Egor_Morozov_2_-_Egor_Morozov.JPG' },
  { id: '1bKuKoemElZTH-tKImJPT1aRYhUjslvw7', slug: 'anya-zraykat', index: 1, filename: 'Anya_Zraykat_headshot-_Kim_Hardy_-_Anya_Zraykat.jpg' },
  { id: '1zTH7p9CiZybhvUpx0LarzzERYbRFGwna', slug: 'anastasia-popkova', index: 1, filename: 'IMG_6801_-_.jpeg' },
  { id: '1pdkFdku4_T99ULFlKEHPLY02GJV5u43E', slug: 'veera-jegorova', index: 1, filename: '39_-_Veera_Jegorova.jpeg' },
  { id: '1ED_bEcj312P-X5cW2jTyl7mXaT-LP9_K', slug: 'stassie-sokolova', index: 1, filename: 'IMG_3690_-_Stassie_Sokolova.jpeg' },
  { id: '1F2ewVrj5ACZZNS1gdzd7z4pnzPdTteiA', slug: 'ishtvan-shadri', index: 1, filename: '761240_4_-_Ishtvan_Shadri.jpg' },

  // Additional secondary photos downloaded
  { id: '1XA5C5JIO-EgT7wZ5_OWgagAMyVOsQHWA', slug: 'daria-zueva', index: 2, filename: 'IMG_5512_-_Daria_Zueva.jpeg' },
  { id: '19BPFSBxBcuqCyA7cvp-RjbcD5FoWxptQ', slug: 'daria-zueva', index: 3, filename: 'IMG_4112_-_Daria_Zueva.jpeg' },
  { id: '12RnZYiyw7e-HAjViA96a36UUjs6uxRpm', slug: 'daria-zueva', index: 4, filename: 'IMG_3189_-_Daria_Zueva.jpeg' },
  { id: '18ylQcnLJ6re9sFlYeJcPXGRVbUkLXbzG', slug: 'daria-zueva', index: 5, filename: 'BRN7915_copy_-_Daria_Zueva.jpeg' },
  { id: '1rbJwxBpPG9oUt4SwQOCpbY330izlJ86Z', slug: 'daria-zueva', index: 6, filename: 'IMG_3191_-_Daria_Zueva.jpeg' },
  { id: '1JB55v-UhBvQB0HHdp53DZ6zUey8ujSgK', slug: 'anna-pisareva', index: 2, filename: 'IMG_3443_-_.JPG' },
  { id: '1U7Iig9VESbKD6hn2DAt7Zsr02PklmCRp', slug: 'anna-pisareva', index: 3, filename: 'IMG_6081_2_-_.jpg' },
  { id: '1VdUIOAuPDWlaeXO3O9ZDh3rSsZ9NY7tr', slug: 'anna-pisareva', index: 4, filename: 'IMG_7203_3_-_.jpg' },
  { id: '1m4YFzeP4F6xL1Ppcylj0YVJtzVmsO7Pd', slug: 'vera-shpak', index: 2, filename: 'IMG_8544_-_Vera_Shpak.jpeg' },
  { id: '1pRIlzGBlbb5Vq2CviwL_yzKXtZ93lCVs', slug: 'vera-shpak', index: 3, filename: 'IMG_8534_-_Vera_Shpak.jpeg' },
  { id: '1D16ijG2LHBSfCZ7R_l8MzMX0j5i6vQf0', slug: 'vera-shpak', index: 4, filename: 'IMG_8533_-_Vera_Shpak.jpeg' },
  { id: '14V9r5_VvGZAkRbl8fCn3fMmOLPt52fD0', slug: 'vera-shpak', index: 5, filename: 'IMG_7532_-_Vera_Shpak.jpeg' },
];

function detectExt(buf, fallbackExt) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return '.webp';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return '.png';
  return fallbackExt.toLowerCase();
}

const localById = new Map();
let copied = 0;

for (const item of MAPPING) {
  const srcPath = path.join(DOWNLOADS_DIR, item.filename);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing downloaded file: ${srcPath}`);
  }
  const buf = fs.readFileSync(srcPath);
  if (buf.length < 1024) {
    throw new Error(`File too small (${buf.length} bytes): ${srcPath}`);
  }
  const ext = detectExt(buf, path.extname(item.filename));
  const destDir = path.join(PUBLIC_PHOTOS_DIR, item.slug);
  fs.mkdirSync(destDir, { recursive: true });
  const outName = `${item.index}${ext}`;
  const destPath = path.join(destDir, outName);
  fs.writeFileSync(destPath, buf);

  const localUrl = `/photos/${item.slug}/${outName}`;
  localById.set(item.id, localUrl);
  copied++;
}

const participants = JSON.parse(fs.readFileSync(PARTICIPANTS_JSON, 'utf8'));
for (const p of participants) {
  for (const ph of p.photos) {
    const localUrl = localById.get(ph.id);
    if (localUrl) {
      ph.url = localUrl;
      ph.fallbackUrl = localUrl;
    }
  }
}

fs.writeFileSync(PARTICIPANTS_JSON, JSON.stringify(participants, null, 2), 'utf8');
console.log(`Copied ${copied} local photos and updated ${participants.length} participants in participants.json`);
