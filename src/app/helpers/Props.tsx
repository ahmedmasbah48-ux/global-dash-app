export interface MultiImagesProps {
    id: number,
    image: string,
}

export interface CategoriyProps {
    id: number,
    title: string,
    description: string,
    image: string,
    parent_id: string,
    slug: string,
}

export interface CategoryWeightProps {
    id: number,
    title: string,
    priceweight: number,
}
export interface LanguageProps {
    id: number,
    label: string,
    image: number,
}



export interface VariantProps {
    id: number,
    title: string,
    subtitle: string,
    supdescription:string,
    description: string,
    composition: string,
    conseil: string,
    label: string,
    createdAt: string,
    updatedAt: string,
    product: ProductProps,
    langage: LanguageProps,
}


export interface ProductProps {
    id: number,
    title: string,
    subtitle: string,
    label:string,
    supdescription:string,
    subdescription:string,
    description: string,
    howToUse: string,
    composition: string,
    conseil: string,
    image: string,
    longueur_cm: number,
    largeur_cm: number,
    hauteur_cm: number,
    createdAt: string,
    slug: string,
    disponibilite: string,
    bestseller: string,
    latest: string,
    sellingPrice: number,
    purchasePriceHT: number,
    // categoryWeights: CategoryWeightProps[],
    productImages: Array<MultiImagesProps>,
    categorie: Array<CategoriyProps>,
}

export interface TotaleProductsProps {
    minPrice: number,
    maxPrice: number,
    totalProducts: number
}

export interface UserProps {
    id: number,
    lastName: string,
    firstName: string,
    loginWith: string,
    telephone: string,
    email: string,
    roles: string[],
}


export interface PromotionProps {
    id: number,
    description: string,
    discount: number,
    status: number,
    dateDebut: string,
    dateFin: string,
    product: Array<ProductProps>
}

export interface PackProps {
    id: number,
    image: string,
    description: string,
    title: string,
    sellingPrice: number,
    itemsQuantity: number,
    status: number,
    dateDebut: string,
    dateFin: string,
    product: Array<ProductProps>
}

export interface ReviewsProps {
    id: number,
    rating: number,
    message: string,
    createdAt: string,
    status: string,
    user: UserProps,
    product?: ProductProps
    pack?: PackProps
}

export interface AdresseProps {
    id: number,
    lastName: string,
    firstName: string,
    pays: string,
    rueInfo: string,
    ville: string,
    region: string,
    codepostal: string,
    telephone: string,
    email: string,
}

export interface OrderItemsProps {
    id: number
    product?: ProductProps
    pack?: PackProps
    variant: VariantProps
    quantity: number
    price: number
    itemtype: string
    isvariant: string
}

export interface OrderProps {
    id: number,
    // facturationAdresse: AdresseProps,
    adress: AdresseProps,
    totalPrice: number,
    itemsQuantity: string,
    orderNote: string,
    paymentMethod: string,
    paymentStatus: string,
    orderStatus: string,
    createdAt: string,
    updatedAt: string ,
    reference: string,
    user: UserProps,
    product?: ProductProps
    pack?: PackProps
    orderItems: OrderItemsProps[]
    delivery: DeliveryProps
}

// export interface MarqueProps {
//     id: number,
//     title: string,
//     description: string,
//     image: string,
// }

export interface SubCategorieProps {
    id: number,
    title: string,
    description: string,
    image: string,
    parent_id: string,
    slug: string,
}

export interface CategorieProps {
    id: number,
    title: string,
    description: string,
    image: string,
    slug: string,
    parent_id: string,
    subCategory: Array<CategorieProps>,
}

export interface DeliveryProps {
    id: number,
    title: string,
    pricelivery: number,
}

export interface SpecialOffersProps {
    id: number,
    title: string,
    product: ProductProps,
    image: string,
}

export interface EmailProps {
    id: number,
    nom: string,
    prenom:string,
    name: string,
    firstName: string,
    email: string,
    subject: string,
    message: string,
    createdAt: string,
    getResponse: number,
    user: UserProps,
}

export interface UrlParamsProps {
    title: string
    disponibilite: string
    bestseller: string
    reference: string
    categoryweight: string
    categorie: string
    page: number
    itemsPerPage: number
}

export interface VariantUrlParamsProps {
    label: string
    disponibilite: string
    bestseller: string
    reference: string
    'product.title': string
    'product.marque': string
    'product.categorie': string
    page: number
    itemsPerPage: number
}


export interface VariantUrlParams{
    id: number
    label: string,
    sellingPrice: number,
    purchasePriceHT: number,
    purchasePriceTTC: number,
    'product.title': string
    page: number
    itemsPerPage: number

}

export interface DefaultOptionProps {
    value: string,
    label: string,
}

export interface OrderModalProps {
    order: OrderProps
    show: boolean
    onHide: () => void
}

export interface OfflineOrderModalProps {
    order: OfflineOrderProps
    show: boolean
    onHide: () => void
}

export interface BlogProps {
    id: number
    title: string
    image: string
    postedBy: string
    description: string
    createdAt: string
    updatedAt: string
    blogImages: Array<MultiImagesProps>,
}

export interface OfflineOrderProps {
    id: number
    reference: string
    fullName: string
    email: string
    telephone: string
    codepostal: number
    ville: string
    adresse: string
    totalPrice: number
    itemsQuantity: number
    orderNote: string
    orderStatus: string
    paymentMethod: string
    paymentStatus: string
    createdAt: string
    updatedAt: string
    offlineOrderItems: OrderItemsProps[]
}

export interface orderAdresseItemProps {
    value: string
    label: string
    style?: string
}

export interface LabelProps {
    value: string
    isRequired?: boolean
    className?: string
}

export interface ReactSelectProps {
    options: any[]
    onChange: ((selectedOption: any) => void) | ((selectedOptions: any) => void)
    isMulti?: boolean
    close?: boolean
}

export interface SubmitButtonProps {
    isLoading: boolean;
    buttonLabel: string;
}

export interface CardHeaderProps {
    target: string
    label: string
}

export interface SubCategoryItemProps {
    data: any
    categorieId: number
    fetchData: any
    deleteSubCategorie: (id: number) => void
}

export interface CodePromoProps {
    id: number
    label: string,
    sellingPrice: number,
    purchasePriceHT: number,
    purchasePriceTTC: number,
    product: ProductProps,

}

export interface EmailDetailsModalProps {
    email: any
    show: boolean
    onHide: () => void
}

export interface PackItemProps {
    data: any
    categorieId: number
    fetchData: any
    deletePackItem: (id: number) => void
}

export interface PackRequestParams {
    title: string
    dateDebut?: string
    dateFin?: string
    status: number | null
    page: number
    itemsPerPage: number
}


export interface PromotionItemProps {
    data: any
    categorieId: number
    fetchData: any
    deletePromotionItem: (id: number) => void
}