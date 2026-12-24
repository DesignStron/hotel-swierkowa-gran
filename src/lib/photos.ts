export const HOTEL_PHOTOS = {
  hero: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=85",
  exteriorWinter:
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
  lobby:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
  fireplace:
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1600&q=80",
  roomStandard:
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=80",
  roomDeluxe:
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=80",
  apartment:
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80",
  roomDetail:
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=80",
  spaPool:
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80",
  sauna:
    "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=80",
  dining:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
  breakfast:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80",
  coffee:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
  mountainView:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80",
  terrace:
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80",
  bath:
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1400&q=80",
};

export const GALLERY_ITEMS: { src: string; alt: string; caption: string }[] = [
  { src: HOTEL_PHOTOS.hero, alt: "Fasada hotelu wieczorem", caption: "Hotel Świerkowa Grań o zmierzchu" },
  { src: HOTEL_PHOTOS.roomDeluxe, alt: "Pokój Deluxe z widokiem", caption: "Pokój Deluxe z balkonem" },
  { src: HOTEL_PHOTOS.spaPool, alt: "Strefa wellness i basen", caption: "Strefa SPA & wellness" },
  { src: HOTEL_PHOTOS.dining, alt: "Restauracja hotelowa", caption: "Kolacje degustacyjne" },
  { src: HOTEL_PHOTOS.apartment, alt: "Apartament rodzinny", caption: "Apartament Rodzinny" },
  { src: HOTEL_PHOTOS.mountainView, alt: "Panorama Tatr", caption: "Widok na tatrzańskie szczyty" },
  { src: HOTEL_PHOTOS.breakfast, alt: "Śniadanie w hotelu", caption: "Śniadania z lokalnych produktów" },
  { src: HOTEL_PHOTOS.sauna, alt: "Relaks w SPA", caption: "Masaże i strefa ciszy" },
  { src: HOTEL_PHOTOS.bath, alt: "Łazienka w apartamencie", caption: "Naturalny kamień i armatura" },
  { src: HOTEL_PHOTOS.terrace, alt: "Taras wypoczynkowy", caption: "Taras letni i ogród" },
  { src: HOTEL_PHOTOS.roomStandard, alt: "Pokój Standard", caption: "Pokój Standard 2-osobowy" },
  { src: HOTEL_PHOTOS.coffee, alt: "Poranna kawa", caption: "Kawa z widokiem na góry" },
];

export interface RoomDetails {
  area: string;
  bed: string;
  view: string;
  photos: { src: string; alt: string }[];
  amenities: string[];
}

export function roomPhotoForService(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("apartament")) return HOTEL_PHOTOS.apartment;
  if (n.includes("deluxe")) return HOTEL_PHOTOS.roomDeluxe;
  if (n.includes("spa") || n.includes("sauna")) return HOTEL_PHOTOS.spaPool;
  return HOTEL_PHOTOS.roomStandard;
}

export function getRoomDetails(name: string): RoomDetails {
  const n = name.toLowerCase();
  if (n.includes("apartament")) {
    return {
      area: "54 m²",
      bed: "Łóżko king-size + rozkładana sofa",
      view: "Panorama lasu i Tatr",
      photos: [
        { src: HOTEL_PHOTOS.apartment, alt: "Apartament Rodzinny — część dzienna" },
        { src: HOTEL_PHOTOS.roomDetail, alt: "Apartament Rodzinny — sypialnia" },
        { src: HOTEL_PHOTOS.bath, alt: "Apartament Rodzinny — łazienka" },
      ],
      amenities: [
        "Oddzielna sypialnia i jasny salon",
        "Aneks kuchenny z ekspresem do kawy",
        "Łazienka z wanną i deszczownicą",
        "Śniadanie rzemieślnicze opcjonalnie",
        "Szybkie Wi-Fi i miejsce parkingowe",
        "Szlafroki lniane i kosmetyki naturalne",
      ],
    };
  }
  if (n.includes("deluxe")) {
    return {
      area: "34 m²",
      bed: "Łóżko małżeńskie king-size",
      view: "Prywatny balkon na Giewont",
      photos: [
        { src: HOTEL_PHOTOS.roomDeluxe, alt: "Pokój Deluxe — wnętrze" },
        { src: HOTEL_PHOTOS.mountainView, alt: "Widok na Tatry z balkonu" },
        { src: HOTEL_PHOTOS.bath, alt: "Pokój Deluxe — łazienka" },
      ],
      amenities: [
        "Prywatny balkon z fotelami",
        "Ekspres kolbowy i wybór herbat",
        "Strefa wypoczynku z miękką sofą",
        "Ogrzewanie podłogowe w łazience",
        "Szybkie Wi-Fi i smart TV",
        "Możliwość rezerwacji prywatnej sauny",
      ],
    };
  }
  return {
    area: "24 m²",
    bed: "Łóżko queen-size lub 2 pojedyncze",
    view: "Świerkowy ogród",
    photos: [
      { src: HOTEL_PHOTOS.roomStandard, alt: "Pokój Standard — wnętrze" },
      { src: HOTEL_PHOTOS.roomDetail, alt: "Pokój Standard — detale" },
      { src: HOTEL_PHOTOS.bath, alt: "Pokój Standard — łazienka" },
    ],
    amenities: [
      "Naturalny dąb i tekstylia z lnu",
      "Łazienka z deszczownicą",
      "Zestaw do parzenia kawy i herbaty",
      "Bezpłatny parking przy hotelu",
      "Szybkie Wi-Fi światłowodowe",
      "Kosmetyki ziołowe z Podhala",
    ],
  };
}

export interface StayPackage {
  id: string;
  title: string;
  durationLabel: string;
  nights: number;
  guests: number;
  roomMatch: string;
  summary: string;
  inclusions: string[];
  noteText: string;
  image: string;
  imageAlt: string;
}

export const STAY_PACKAGES: StayPackage[] = [
  {
    id: "weekend-cisza",
    title: "Weekend w ciszy",
    durationLabel: "2 doby · dla 2 osób",
    nights: 2,
    guests: 2,
    roomMatch: "deluxe",
    summary:
      "Krótki reset w pokoju z balkonem na góry, poranny rytuał przy kawie i wieczór w strefie saun.",
    inclusions: [
      "2 noclegi w pokoju Deluxe z balkonem",
      "Codzienne śniadanie rzemieślnicze",
      "Zniżka 20% na prywatną sesję SPA",
      "Późne wymeldowanie do 13:00 (w miarę dostępności)",
    ],
    noteText: "Pakiet: Weekend w ciszy (2 doby, późne wymeldowanie).",
    image: HOTEL_PHOTOS.roomDeluxe,
    imageAlt: "Pokój Deluxe na weekendowy wyjazd w Tatry",
  },
  {
    id: "rodzinny-pobyt",
    title: "Rodzinny tydzień w Tatrach",
    durationLabel: "4 doby · do 4 osób",
    nights: 4,
    guests: 4,
    roomMatch: "apartament",
    summary:
      "Przestronny apartament z aneksem kuchennym, bliskością szlaków i miejscem na wspólne wieczory.",
    inclusions: [
      "4 noclegi w Apartamencie Rodzinnym",
      "Darmowe łóżeczko i krzesełko na życzenie",
      "Mapa najłatwiejszych szlaków z recepcji",
      "Bezpłatne miejsce w parkingu monitorowanym",
    ],
    noteText: "Pakiet: Rodzinny tydzień w Tatrach (4 doby).",
    image: HOTEL_PHOTOS.apartment,
    imageAlt: "Apartament Rodzinny w Hotelu Świerkowa Grań",
  },
  {
    id: "regeneracja-spa",
    title: "Góry i regeneracja",
    durationLabel: "3 doby · dla 2 osób",
    nights: 3,
    guests: 2,
    roomMatch: "standard",
    summary:
      "Trzy spokojne doby dla osób wracających ze szlaków, które cenią ciszę, ciepły kamień i lokalną kuchnię.",
    inclusions: [
      "3 noclegi w pokoju Standard 2-osobowym",
      "Poranne śniadania ze świeżym pieczywem",
      "Napary ziołowe po powrocie z wędrówki",
      "Pierwszeństwo rezerwacji strefy wellness",
    ],
    noteText: "Pakiet: Góry i regeneracja (3 doby).",
    image: HOTEL_PHOTOS.sauna,
    imageAlt: "Strefa regeneracji i masażu w hotelu",
  },
];
