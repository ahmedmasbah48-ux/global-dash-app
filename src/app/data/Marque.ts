interface IMarque {
  id: number;
  marque: string;
  description: string;
  url: string;
  image: string;
  icon: string;
  etat: string;
}

const marque: IMarque[] = [
  {
    id: 1,
    marque: "Nike",
    description:
      "An American multinational corporation that is engaged in the design, development, manufacturing, and worldwide marketing and sales of footwear, apparel, equipment, accessories, and services.",
    url: "https://www.nike.com/",
    image: "https://cdn.iconscout.com/icon/free/png-512/free-icon-design-3049917-2538268.png?f=avif&w=256",
    icon: "https://www.logosvgpng.com/wp-content/uploads/2020/12/nike-logo.png",
    etat: "active",
  },
  {
    id: 2,
    marque: "Adidas",
    description:
      "A German multinational corporation, founded and headquartered in Herzogenaurach, Germany, that designs and manufactures shoes, clothing, and accessories.",
    url: "https://www.adidas.com/",
    image: "https://cdn.iconscout.com/icon/free/png-512/free-icon-design-3049917-2538268.png?f=avif&w=256",
    icon: "https://www.logosvgpng.com/wp-content/uploads/2021/01/adidas-logo.png",
    etat: "active",
  },
  {
    id: 3,
    marque: "Puma",
    description:
      "A German multinational corporation that designs and manufactures athletic and casual footwear, apparel and accessories.",
    url: "https://us.puma.com/",
    image: "https://cdn.iconscout.com/icon/free/png-512/free-icon-design-3049917-2538268.png?f=avif&w=256",
    icon: "https://www.logosvgpng.com/wp-content/uploads/2021/01/puma-logo.png",
    etat: "active",
  },
  {
    id: 4,
    marque: "Reebok",
    description:
      "A British-American footwear and clothing company, and a subsidiary of German sporting goods giant Adidas since 2005.",
    url: "https://www.reebok.com/",
    image: "https://cdn.iconscout.com/icon/free/png-512/free-icon-design-3049917-2538268.png?f=avif&w=256",
    icon: "https://www.logosvgpng.com/wp-content/uploads/2021/01/reebok-logo.png",
    etat: "active",
  },
  {
    id: 5,
    marque: "Under Armour",
    description: "An American company that manufactures footwear, sports, and casual apparel.",
    url: "https://www.underarmour.com/",
    image: "https://cdn.iconscout.com/icon/free/png-512/free-icon-design-3049917-2538268.png?f=avif&w=256",
    icon: "https://www.logosvgpng.com/wp-content/uploads/2021/01/under-armour-logo.png",
    etat: "active",
  },
];

export default marque;
