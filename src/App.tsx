
import { useCallback, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'

import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Reservations from './pages/Reservations'
import PublicEnxoval from './pages/PublicEnxoval'
import Auth from './components/auth/Auth'

import { supabase } from './lib/supabase'

import type { Product, ProductSize } from './types/Product'

type Page = 'dashboard' | 'products' | 'reservations'

interface SupabaseProductRow {
    id: string
    name: string
    category: string
    tracking_mode: 'sizes' | 'simple'
    quantity: number | null
    acquired: number
    notes: string | null
    created_at: string
    product_sizes: {
        id: string
        size: string
        quantity: number
        acquired: number
    }[]
}

function App() {
    // Identificar se o visitante está acessando a lista pública
    const isPublicRoute =
        window.location.pathname.replace(/\/+$/, '') === '/lista'

    // Autenticação
    const [user, setUser] = useState<User | null>(null)
    const [checkingSession, setCheckingSession] = useState(true)

    useEffect(() => {
        let isMounted = true

        const checkSession = async () => {
            const { data, error } = await supabase.auth.getSession()

            if (isMounted) {
                setUser(error ? null : data.session?.user ?? null)
                setCheckingSession(false)
            }
        }

        void checkSession()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (isMounted) {
                setUser(session?.user ?? null)
                setCheckingSession(false)
            }
        })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    // Produtos administrativos
    const [products, setProducts] = useState<Product[]>([])
    const [productsLoading, setProductsLoading] = useState(true)
    const [productsError, setProductsError] = useState('')

    // Buscar produtos no Supabase
    const loadProducts = useCallback(async (showLoading = true) => {
        if (!user) {
            setProducts([])
            setProductsLoading(false)
            return
        }

        if (showLoading) {
            setProductsLoading(true)
        }

        setProductsError('')

        const { data, error } = await supabase
            .from('products')
            .select(`
                id,
                name,
                category,
                tracking_mode,
                quantity,
                acquired,
                notes,
                created_at,
                product_sizes (
                    id,
                    size,
                    quantity,
                    acquired
                )
            `)
            .eq('owner_id', user.id)
            .eq('is_active', true)
            .order('created_at', { ascending: true })

        if (error) {
            console.error('Erro ao buscar produtos:', error)

            setProductsError(
                'Não foi possível carregar os produtos. Verifique sua conexão e tente novamente.'
            )

            setProductsLoading(false)
            return
        }

        const rows = data as unknown as SupabaseProductRow[]

        const loadedProducts: Product[] = rows.map((row) => {
            const sizes: ProductSize[] = (row.product_sizes ?? []).map(
                (size) => ({
                    id: size.id,
                    size: size.size,
                    quantity: size.quantity,
                    acquired: size.acquired,
                })
            )

            return {
                id: row.id,
                name: row.name,
                category: row.category,
                trackingMode: row.tracking_mode,
                sizes,
                quantity: row.quantity ?? undefined,
                acquired: row.acquired,
                notes: row.notes ?? undefined,
                createdAt: row.created_at,
            }
        })

        setProducts(loadedProducts)
        setProductsLoading(false)
    }, [user])

    // Carregar produtos quando o usuário estiver autenticado
    useEffect(() => {
        void loadProducts()
    }, [loadProducts])

    // Página atual
    const [currentPage, setCurrentPage] = useState<Page>('dashboard')

    // Categoria selecionada
    const [selectedCategory, setSelectedCategory] = useState<string | null>(
        null
    )

    // Produto selecionado para edição
    const [selectedProductId, setSelectedProductId] = useState<string | null>(
        null
    )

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

    // A lista pública não exige autenticação
    if (isPublicRoute) {
        return <PublicEnxoval />
    }

    // Aguardar verificação da sessão
    if (checkingSession) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F7F6F1]">
                <p className="text-[#526B58]">
                    Carregando Meu Enxoval...
                </p>
            </div>
        )
    }

    // Exibir login se não houver usuário autenticado
    if (!user) {
        return <Auth />
    }

    // Aguardar carregamento inicial dos produtos
    if (productsLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F7F6F1]">
                <p className="text-[#526B58]">
                    Carregando produtos...
                </p>
            </div>
        )
    }

    // Exibir erro de carregamento
    if (productsError) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F7F6F1] p-6">
                <p className="text-center text-[#526B58]">
                    {productsError}
                </p>

                <button
                    type="button"
                    onClick={() => void loadProducts()}
                    className="rounded-lg bg-[#526B58] px-5 py-2 text-white hover:bg-[#405544]"
                >
                    Tentar novamente
                </button>
            </div>
        )
    }

    // Aplicativo administrativo autenticado
    return (
        <div className="flex min-h-screen flex-col bg-[#F7F6F1] lg:flex-row">
            <Sidebar
                currentPage={currentPage}
                onNavigate={handleNavigate}
            />

            <main className="min-w-0 w-full flex-1">
                <Header />

                <div className="w-full p-4 sm:p-6">
                    {currentPage === 'dashboard' ? (
                        <Dashboard
                            products={products}
                            onSelectCategory={handleSelectCategory}
                            onSelectProduct={handleSelectProduct}
                        />
                    ) : currentPage === 'products' ? (
                        <Products
                            products={products}
                            setProducts={setProducts}
                            selectedCategory={selectedCategory}
                            onClearCategory={handleClearCategory}
                            selectedProductId={selectedProductId}
                            onClearSelectedProduct={
                                handleClearSelectedProduct
                            }
                        />
                    ) : (
                        <Reservations
                            onRefreshProducts={() => loadProducts(false)}
                        />
                    )}
                </div>
            </main>
        </div>
    )
}

export default App
