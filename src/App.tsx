
import { useCallback, useEffect, useState } from 'react'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'

import Dashboard from './pages/Dashboard'
import Products from './pages/Products'

import type { Product } from './types/Product'

type Page = 'dashboard' | 'products'

const STORAGE_KEY = 'ezequiel-enxoval-products'

function App() {
    // Produtos
    const [products, setProducts] = useState<Product[]>(() => {
        try {
            const savedProducts = localStorage.getItem(STORAGE_KEY)

            return savedProducts ? JSON.parse(savedProducts) : []
        } catch {
            return []
        }
    })

    // Página atual
    const [currentPage, setCurrentPage] =
        useState<Page>('dashboard')

    // Categoria selecionada
    const [selectedCategory, setSelectedCategory] =
        useState<string | null>(null)

    // Produto selecionado para edição
    const [selectedProductId, setSelectedProductId] =
        useState<string | null>(null)

    // Salvar produtos no localStorage
    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(products)
        )
    }, [products])

    // Limpar produto selecionado
    const handleClearSelectedProduct = useCallback(() => {
        setSelectedProductId(null)
    }, [])

    // Navegação
    const handleNavigate = (page: Page) => {
        setCurrentPage(page)

        if (page === 'products') {
            setSelectedCategory(null)
            setSelectedProductId(null)
        }
    }

    // Selecionar categoria no Dashboard
    const handleSelectCategory = (category: string) => {
        setSelectedCategory(category)
        setSelectedProductId(null)
        setCurrentPage('products')
    }

    // Selecionar produto no Dashboard para edição
    const handleSelectProduct = (productId: string) => {
        setSelectedProductId(productId)
        setSelectedCategory(null)
        setCurrentPage('products')
    }

    // Remover filtro de categoria
    const handleClearCategory = () => {
        setSelectedCategory(null)
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#F7F6F1] lg:flex-row">

            {/* Menu lateral */}
            <Sidebar
                currentPage={currentPage}
                onNavigate={handleNavigate}
            />

            {/* Conteúdo principal */}
            <main className="min-w-0 w-full flex-1">

                <Header />

                <div className="w-full p-4 sm:p-6">
                    {currentPage === 'dashboard' ? (
                        <Dashboard
                            products={products}
                            onSelectCategory={handleSelectCategory}
                            onSelectProduct={handleSelectProduct}
                        />
                    ) : (
                        <Products
                            products={products}
                            setProducts={setProducts}
                            selectedCategory={selectedCategory}
                            onClearCategory={handleClearCategory}
                            selectedProductId={selectedProductId}
                            onClearSelectedProduct={handleClearSelectedProduct}
                        />
                    )}
                </div>

            </main>
        </div>
    )
}

export default App
