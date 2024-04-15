interface ICategorie {
  id: number;
  categorie: string;
  description: string;
  parent: string | null;
  url: string;
  image: string,
  icon: string;
  etat: string;
  priorite: string;
}

const categorie: ICategorie[] = [
  {
    id: 1,
    categorie: "Electronics",
    description: "Electronic devices and accessories",
    parent: 'parent',
    url: "/electronics",
    image: 'https://picsum.photos/id/5/200/300',
    icon: "fas fa-tv",
    etat: 'active',
    priorite: 'Low',
  },
  {
    id: 2,
    categorie: "Computers",
    description: "Computers and related accessories",
    parent: 'parent',
    url: "/electronics/computers",
    image: 'https://picsum.photos/id/5/200/300',
    icon: "fas fa-desktop",
    etat: 'active',
    priorite: 'Low',
  },
  {
    id: 3,
    categorie: "Laptops",
    description: "Laptops and related accessories",
    parent: 'parent',
    url: "/electronics/computers/laptops",
    image: 'https://picsum.photos/id/5/200/300',
    icon: "fas fa-laptop",
    etat: 'active',
    priorite: 'Low',
  },
  {
    id: 4,
    categorie: "Books",
    description: "Books and related products",
    parent: 'parent',
    url: "/books",
    image: 'https://picsum.photos/id/5/200/300',
    icon: "fas fa-book",
    etat: 'active',
    priorite: 'Low',
  },
  {
    id: 5,
    categorie: "Fiction",
    description: "Fiction books",
    parent: 'parent',
    url: "/books/fiction",
    image: 'https://picsum.photos/id/5/200/300',
    icon: "fas fa-book-open",
    etat: 'active',
    priorite: 'Low',
  },
];

export default categorie;
