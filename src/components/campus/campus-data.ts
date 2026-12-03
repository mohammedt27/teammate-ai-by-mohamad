/** Coordinates trace the uploaded drawing, not inferred architectural dimensions. */
export interface CampusRoom {
  number: number;
  code: string;
  ar: string;
  en: string;
  center: readonly [number, number];
  boundary: string;
}
export const PLAN_WIDTH = 1008;
export const PLAN_HEIGHT = 767;
export const campusRooms: readonly CampusRoom[] = [
  {
    number: 1,
    code: "G201",
    ar: "شعبة الدراسات والتخطيط والاحصاء",
    en: "Studies, Planning & Statistics Division",
    center: [580, 577],
    boundary: "566,536 612,580 573,620 551,595 551,582 527,582",
  },
  {
    number: 2,
    code: "V201",
    ar: "التدريسيين",
    en: "Teaching Staff",
    center: [692, 510],
    boundary: "687,480 713,506 687,533 662,508",
  },
  {
    number: 3,
    code: "V202",
    ar: "التدريسيين",
    en: "Teaching Staff",
    center: [713, 533],
    boundary: "713,507 739,532 713,558 688,533",
  },
  {
    number: 4,
    code: "V203",
    ar: "التدريسيات",
    en: "Female Teaching Staff",
    center: [737, 556],
    boundary: "739,533 764,558 738,583 713,558",
  },
  {
    number: 5,
    code: "V204",
    ar: "التدريسيات",
    en: "Female Teaching Staff",
    center: [762, 581],
    boundary: "764,559 789,584 763,609 738,584",
  },
  {
    number: 6,
    code: "T201",
    ar: "تواليت نسائي",
    en: "Women's Restroom",
    center: [768, 515],
    boundary: "757,500 770,487 787,504 772,521",
  },
  {
    number: 7,
    code: "T202",
    ar: "تواليت رجالي",
    en: "Men's Restroom",
    center: [777, 501],
    boundary: "770,487 783,474 801,492 788,504",
  },
  {
    number: 8,
    code: "G202",
    ar: "سكرتارية قسم هندسة تقنيات الذكاء الاصطناعي",
    en: "AI Engineering Department Secretariat",
    center: [818, 508],
    boundary: "802,491 824,470 847,494 823,519",
  },
  {
    number: 9,
    code: "G203",
    ar: "رئيس قسم هندسة تقنيات الذكاء الاصطناعي",
    en: "Head of AI Engineering Department",
    center: [853, 477],
    boundary: "825,468 853,440 890,477 862,505",
  },
  {
    number: 10,
    code: "G204",
    ar: "مقرر قسم هندسة تقنيات الذكاء الاصطناعي",
    en: "AI Engineering Department Coordinator",
    center: [830, 446],
    boundary: "802,441 827,415 854,442 829,468",
  },
  {
    number: 11,
    code: "V205",
    ar: "التدريسيين",
    en: "Teaching Staff",
    center: [792, 414],
    boundary: "753,422 794,381 828,415 786,457",
  },
  {
    number: 12,
    code: "T203",
    ar: "تواليت نسائي",
    en: "Women's Restroom",
    center: [859, 365],
    boundary: "847,348 864,334 879,352 863,369",
  },
  {
    number: 13,
    code: "C201",
    ar: "قاعة الامن السيبراني ٢",
    en: "Cybersecurity Classroom 2",
    center: [784, 277],
    boundary: "744,282 791,234 840,283 793,331",
  },
  {
    number: 14,
    code: "LPH201",
    ar: "مختبر الالكترونيك الرقمي",
    en: "Digital Electronics Laboratory",
    center: [715, 210],
    boundary: "633,214 700,148 791,233 744,281",
  },
  {
    number: 15,
    code: "C202",
    ar: "قاعة الذكاء الاصطناعي ٢",
    en: "Artificial Intelligence Classroom 2",
    center: [649, 272],
    boundary: "590,262 632,217 698,281 650,326",
  },
  {
    number: 16,
    code: "C203",
    ar: "قاعة الذكاء الاصطناعي ٣",
    en: "Artificial Intelligence Classroom 3",
    center: [718, 351],
    boundary: "650,326 698,281 777,357 729,399",
  },
  {
    number: 17,
    code: "V206",
    ar: "التدريسيين",
    en: "Teaching Staff",
    center: [662, 155],
    boundary: "633,124 675,124 700,148 654,193 632,171",
  },
  {
    number: 18,
    code: "C204",
    ar: "قاعة قسم هندسة تقنيات المعلومات وشبكات الحاسوب ٣",
    en: "Information Technology & Computer Networks Classroom 3",
    center: [506, 149],
    boundary: "455,123 586,123 586,172 455,172",
  },
  {
    number: 19,
    code: "G205",
    ar: "رئيس قسم هندسة تقنيات الامن السيبراني",
    en: "Head of Cybersecurity Engineering Department",
    center: [429, 146],
    boundary: "408,124 455,124 455,171 408,171",
  },
  {
    number: 20,
    code: "G206",
    ar: "مقرر قسم هندسة تقنيات الامن السيبراني",
    en: "Cybersecurity Engineering Department Coordinator",
    center: [393, 141],
    boundary: "361,123 407,123 407,171 381,193 335,149",
  },
  {
    number: 21,
    code: "C205",
    ar: "قاعة الامن السيبراني ١",
    en: "Cybersecurity Classroom 1",
    center: [339, 212],
    boundary: "242,244 334,150 428,242 336,337",
  },
  {
    number: 22,
    code: "LGE201",
    ar: "مختبر البرمجة ١",
    en: "Programming Laboratory 1",
    center: [274, 329],
    boundary: "193,292 242,244 336,337 282,387",
  },
  {
    number: 23,
    code: "T204",
    ar: "تواليت رجالي",
    en: "Men's Restroom",
    center: [175, 377],
    boundary: "153,378 180,352 199,371 173,397",
  },
  {
    number: 24,
    code: "G207",
    ar: "اللجنة الامتحانية",
    en: "Examination Committee",
    center: [215, 479],
    boundary: "161,493 247,408 280,441 305,466 217,552",
  },
  {
    number: 25,
    code: "C206",
    ar: "قاعة الذكاء الاصطناعي ١",
    en: "Artificial Intelligence Classroom 1",
    center: [294, 553],
    boundary: "217,552 305,466 380,539 293,626",
  },
  {
    number: 26,
    code: "G208",
    ar: "وحدة الشؤون العلمية",
    en: "Scientific Affairs Unit",
    center: [463, 584],
    boundary: "443,537 495,583 495,595 471,620 423,578",
  },
];
export function findCampusRooms(query: string): readonly CampusRoom[] {
  const normalized = query
    .trim()
    .toLocaleLowerCase()
    .replace(/[٠-٩]/g, (n) => String("٠١٢٣٤٥٦٧٨٩".indexOf(n)));
  return campusRooms.filter((room) =>
    `${room.number} ${room.code} ${room.ar} ${room.en}`.toLocaleLowerCase().includes(normalized),
  );
}
