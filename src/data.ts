import { Neighborhood } from "./types";

export const defaultNeighborhoods: Neighborhood[] = [
  {
    id: "hada",
    name: "Al-Hada",
    nameAr: "منطقة الهدا",
    coordinates: { x: 30, y: 35 },
    venues: [
      {
        id: "taif-cable-car",
        name: "Taif Cable Car",
        nameAr: "تلفريك الطائف",
        categoryAr: "تلفريك ومعلم سياحي",
        liveCrowd: 85,
        historicalBusy: [10, 15, 20, 25, 30, 45, 60, 75, 80, 85, 90, 85, 75, 60, 55, 60, 75, 85, 90, 85, 70, 50, 30, 15],
        isOpen: true
      },
      {
        id: "kar-tourist-village",
        name: "Kar Tourist Village",
        nameAr: "قرية الكر السياحية",
        categoryAr: "منتجع وملاهي مائية",
        liveCrowd: 72,
        historicalBusy: [5, 10, 15, 20, 35, 50, 60, 70, 75, 72, 70, 65, 60, 50, 45, 55, 70, 80, 85, 75, 60, 40, 20, 10],
        isOpen: true
      },
      {
        id: "hada-lookout",
        name: "Al-Hada Mountain Lookout",
        nameAr: "مطل عقبة الهدا",
        categoryAr: "مطل طبيعي ومرتفعات",
        liveCrowd: 55,
        historicalBusy: [0, 5, 10, 10, 20, 30, 40, 50, 55, 55, 60, 65, 70, 60, 50, 55, 65, 75, 85, 80, 65, 45, 25, 10],
        isOpen: true
      }
    ]
  },
  {
    id: "shafa",
    name: "Al-Shafa",
    nameAr: "مرتفعات الشفا",
    coordinates: { x: 25, y: 70 },
    venues: [
      {
        id: "jabal-dakka",
        name: "Jabal Dakka",
        nameAr: "قمة جبل دكا",
        categoryAr: "أعلى قمة جبلية بالمنطقة",
        liveCrowd: 65,
        historicalBusy: [5, 10, 15, 20, 30, 40, 55, 65, 70, 65, 60, 55, 50, 45, 40, 50, 60, 70, 85, 90, 75, 50, 25, 10],
        isOpen: true
      },
      {
        id: "shafa-national-park",
        name: "Al-Shafa National Park",
        nameAr: "منتزه الشفا الوطني",
        categoryAr: "غابات طبيعية ومنتزه",
        liveCrowd: 40,
        historicalBusy: [0, 0, 0, 0, 5, 15, 25, 35, 40, 40, 45, 50, 55, 50, 40, 45, 50, 65, 80, 85, 65, 40, 15, 0],
        isOpen: true
      },
      {
        id: "shafa-rose-farms",
        name: "Taif Rose Farms",
        nameAr: "مزارع ورد الطائف بالشفا",
        categoryAr: "مزارع ومصانع تقطير الورد",
        liveCrowd: 90,
        historicalBusy: [10, 5, 5, 15, 35, 55, 70, 80, 85, 90, 95, 90, 80, 75, 60, 55, 65, 80, 92, 95, 85, 70, 45, 20],
        isOpen: true
      }
    ]
  },
  {
    id: "historic-taif",
    name: "Historic Taif",
    nameAr: "المنطقة التاريخية (البلد)",
    coordinates: { x: 65, y: 45 },
    venues: [
      {
        id: "historic-souq",
        name: "Al-Balad Historic Souq",
        nameAr: "سوق البلد التاريخي",
        categoryAr: "سوق شعبي ومحلات تراثية",
        liveCrowd: 94,
        historicalBusy: [0, 0, 0, 0, 15, 35, 55, 75, 90, 94, 96, 92, 75, 60, 75, 85, 90, 95, 98, 90, 70, 40, 10, 0],
        isOpen: true
      },
      {
        id: "shubra-palace",
        name: "Shubra Palace Museum",
        nameAr: "متحف قصر شبرا التاريخي",
        categoryAr: "متحف وقصر أثري",
        liveCrowd: 30,
        historicalBusy: [0, 0, 0, 0, 5, 15, 25, 30, 30, 30, 35, 40, 30, 20, 15, 10, 5, 0, 0, 0, 0, 0, 0, 0],
        isOpen: true
      },
      {
        id: "king-fahd-garden",
        name: "King Fahd Garden",
        nameAr: "حديقة الملك فهد التاريخية",
        categoryAr: "منتزه ومسطحات خضراء",
        liveCrowd: 58,
        historicalBusy: [5, 0, 0, 0, 10, 20, 30, 40, 50, 58, 60, 65, 70, 60, 50, 55, 65, 75, 85, 80, 65, 45, 25, 10],
        isOpen: true
      }
    ]
  },
  {
    id: "ruddaf",
    name: "Ar-Ruddaf & Faisaliah",
    nameAr: "منطقة الردف والفيصلية",
    coordinates: { x: 55, y: 75 },
    venues: [
      {
        id: "ruddaf-park",
        name: "Ar-Ruddaf Interactive Park",
        nameAr: "منتزه الردف التفاعلي",
        categoryAr: "حديقة النافورة الراقصة",
        liveCrowd: 88,
        historicalBusy: [0, 0, 0, 0, 10, 25, 45, 65, 80, 88, 92, 90, 80, 65, 70, 80, 85, 90, 95, 92, 75, 45, 15, 0],
        isOpen: true
      },
      {
        id: "jouri-mall",
        name: "Jouri Mall",
        nameAr: "جوري مول الطائف",
        categoryAr: "مركز تسوق وترفيه",
        liveCrowd: 76,
        historicalBusy: [0, 0, 0, 0, 10, 20, 35, 50, 65, 76, 80, 85, 75, 60, 55, 65, 75, 85, 90, 85, 70, 45, 15, 0],
        isOpen: true
      },
      {
        id: "ghaim-cafe",
        name: "Ghaim Cafe & Restaurant",
        nameAr: "مقهى ومطعم غيم سبيشالتي",
        categoryAr: "مقهى مطل ومرتفع",
        liveCrowd: 95,
        historicalBusy: [20, 15, 10, 5, 20, 40, 60, 80, 90, 95, 98, 95, 85, 75, 70, 75, 85, 95, 98, 95, 85, 70, 50, 30],
        isOpen: true
      }
    ]
  }
];
