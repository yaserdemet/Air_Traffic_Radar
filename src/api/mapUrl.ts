type mapUrl = {
  url: string;
  attribution: string;
};

// Harita anahtarı tarayıcıda görünür (karo adresinin parçasıdır), bu yüzden VITE_ önekli.
const cartoKey = import.meta.env.VITE_CARTO_API_KEY;
const osm = `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`;

// Anahtar varsa koyu CARTO haritası, yoksa anahtarsız OpenStreetMap.
export const mapUrlForBlackEditon: mapUrl = cartoKey
  ? {
      url: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png?key=${encodeURIComponent(cartoKey)}`,
      attribution: `${osm} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
    }
  : {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: osm,
    };
