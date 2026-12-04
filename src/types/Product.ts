export interface ProductSize {
    id: string
    size: string
    quantity: number
    acquired: number
}

export interface Product {
    id: string
    name: string
    category: string
    trackingMode: 'sizes' | 'simple'
    sizes?: ProductSize[]
    quantity?: number
    acquired?: number
    notes?: string
    createdAt: string
}

export const productCategories = [
    'Roupinhas',
    'Higiene',
    'Passeio',
    'Alimentação',
    'Quarto',
    'Banho',
    'Saúde',
    'Brinquedos',
    'Livros',
    'Mamãe',
    'Outros',
]