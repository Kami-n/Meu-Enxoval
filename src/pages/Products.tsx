
import { useEffect, useState } from 'react'
import {
    Plus,
    Package,
    X,
    Search,
    SlidersHorizontal,
    ArrowUpDown,
} from 'lucide-react'

import ProductForm from '../components/products/ProductForm'
import ProductList from '../components/products/ProductList'
import { calculateProductStats } from '../utils/productStats'
import { supabase } from '../lib/supabase'

import type { Product } from '../types/Product'
import type { Dispatch, SetStateAction } from 'react'

interface ProductsProps {
    products: Product[]
    setProducts: Dispatch<SetStateAction<Product[]>>
    selectedCategory: string | null
    onClearCategory: () => void
    selectedProductId: string | null
    onClearSelectedProduct: () => void
}

type SortOption =
    | 'default'
    | 'name-asc'
    | 'name-desc'
    | 'category'
    | 'pending-desc'
    | 'pending-asc'

const categories = [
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

// Calcular quantidade pendente de cada produto
function getPendingQuantity(product: Product): number {
    let desired = 0
    let acquired = 0

    if (product.trackingMode === 'sizes') {
        desired = (product.sizes ?? []).reduce(
            (total, item) => total + item.quantity,
            0
        )

        acquired = (product.sizes ?? []).reduce(
            (total, item) => total + item.acquired,
            0
        )
    } else {
        desired = product.quantity ?? 0
        acquired = product.acquired ?? 0
    }

    return Math.max(0, desired - acquired)
}

function Products({
                      products,
                      setProducts,
                      selectedCategory,
                      onClearCategory,
                      selectedProductId,
                      onClearSelectedProduct,
                  }: ProductsProps) {
    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null)

    const [showForm, setShowForm] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] =
        useState<string | null>(selectedCategory)

    const [sortOrder, setSortOrder] =
        useState<SortOption>('default')

    const [actionError, setActionError] = useState('')

    // Sincronizar o filtro recebido pelo Dashboard
    useEffect(() => {
        setCategoryFilter(selectedCategory)
    }, [selectedCategory])

    // Abrir automaticamente o produto selecionado no Dashboard
    useEffect(() => {
        if (!selectedProductId) return

        const productToEdit = products.find(
            (product) => product.id === selectedProductId
        )

        if (productToEdit) {
            setSelectedProduct(productToEdit)
            setShowForm(true)
        }

        onClearSelectedProduct()
    }, [
        selectedProductId,
        products,
        onClearSelectedProduct,
    ])

    // Filtrar por categoria e nome
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase('pt-BR')

    const filteredProducts = products.filter((product) => {
        const matchesCategory = categoryFilter
            ? product.category === categoryFilter
            : true

        const matchesName = product.name
            .toLocaleLowerCase('pt-BR')
            .includes(normalizedSearch)

        return matchesCategory && matchesName
    })

    // Ordenar produtos
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        switch (sortOrder) {
            case 'name-asc':
                return a.name.localeCompare(b.name, 'pt-BR')

            case 'name-desc':
                return b.name.localeCompare(a.name, 'pt-BR')

            case 'category':
                return (
                    a.category.localeCompare(b.category, 'pt-BR') ||
                    a.name.localeCompare(b.name, 'pt-BR')
                )

            case 'pending-desc':
                return getPendingQuantity(b) - getPendingQuantity(a)

            case 'pending-asc':
                return getPendingQuantity(a) - getPendingQuantity(b)

            default:
                return 0
        }
    })

    // Salvar produto novo ou edição no Supabase
    async function handleSave(product: Product): Promise<void> {
        setActionError('')

        const { error } = await supabase.rpc('save_product', {
            p_product: product,
        })

        if (error) {
            console.error('Erro ao salvar produto:', error)

            const reservationSizeError =
                'Não é possível remover um tamanho que possui reservas vinculadas.'

            const errorMessage = error.message.includes(
                'Não é possível remover um tamanho que possui reservas vinculadas'
            )
                ? reservationSizeError
                : error.message ||
                'Não foi possível salvar o produto. Tente novamente.'

            throw new Error(errorMessage)
        }

        // Atualizar a lista somente após confirmação do Supabase
        setProducts((current) => {
            const exists = current.some(
                (item) => item.id === product.id
            )

            if (exists) {
                return current.map((item) =>
                    item.id === product.id ? product : item
                )
            }

            return [...current, product]
        })

        setShowForm(false)
        setSelectedProduct(null)
        onClearSelectedProduct()
    }

    // Editar produto
    function handleEdit(product: Product) {
        setActionError('')
        setSelectedProduct(product)
        setShowForm(true)
    }

    // Cancelar edição ou cadastro
    function handleCancel() {
        setShowForm(false)
        setSelectedProduct(null)
        onClearSelectedProduct()
    }

    // Adicionar novo produto
    function handleAddProduct() {
        setActionError('')
        setSelectedProduct(null)
        setShowForm(true)
        onClearSelectedProduct()
    }

    // Excluir produto da lista (exclusão lógica)

    async function handleDelete(id: string) {
        const confirmed = window.confirm(
            'Tem certeza de que deseja excluir este produto? Ele será removido da sua lista, mas os registros de possíveis reservas serão preservados.'
        )

        if (!confirmed) return

        setActionError('')

        const { error } = await supabase.rpc(
            'deactivate_product',
            {
                p_product_id: id,
            }
        )

        if (error) {
            console.error('Erro ao excluir produto:', error)

            const errorMessage = error.message.includes(
                'Não é possível excluir este produto enquanto houver reservas ativas'
            )
                ? 'Não é possível excluir este produto enquanto houver reservas ativas. Cancele ou confirme as reservas primeiro.'
                : error.message || 'Não foi possível excluir o produto. Tente novamente.'

            setActionError(errorMessage)
            return
        }

        // Remover da interface somente após confirmação do banco
        setProducts((current) =>
            current.filter((product) => product.id !== id)
        )

        if (selectedProduct?.id === id) {
            setSelectedProduct(null)
            setShowForm(false)
        }
    }

    // Limpar busca e categoria
    function handleClearFilters() {
        setSearchTerm('')
        setCategoryFilter(null)
        onClearCategory()
    }

    // Estatísticas dos produtos filtrados
    const stats = calculateProductStats(filteredProducts)

    return (
        <div className="w-full min-w-0 space-y-5">

            {/* Cabeçalho */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold text-[#536B56] sm:text-3xl">
                        Meu Enxoval
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Organize tudo o que você e o Ezequiel vão precisar.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAddProduct}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#829A83] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6F896F] sm:w-auto"
                >
                    <Plus size={18} />
                    Adicionar produto
                </button>
            </div>

            {/* Mensagem de erro das operações */}
            {actionError && (
                <div
                    role="alert"
                    className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
                >
                    <p>{actionError}</p>

                    <button
                        type="button"
                        onClick={() => setActionError('')}
                        aria-label="Fechar mensagem"
                        className="shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Busca e filtro de categoria */}
            {!showForm && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    {/* Busca */}
                    <div className="relative w-full">
                        <Search
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#829A83]"
                        />

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            placeholder="Buscar produto pelo nome..."
                            aria-label="Buscar produto pelo nome"
                            className="w-full rounded-xl border border-[#E8E5DC] bg-white py-3 pl-11 pr-11 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20"
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                aria-label="Limpar busca"
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 transition hover:bg-[#EEF3EB] hover:text-[#536B56]"
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>

                    {/* Categoria */}
                    <div className="relative w-full">
                        <SlidersHorizontal
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#829A83]"
                        />

                        <select
                            value={categoryFilter ?? ''}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value || null)
                            }
                            aria-label="Filtrar por categoria"
                            className="w-full appearance-none rounded-xl border border-[#E8E5DC] bg-white py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20"
                        >
                            <option value="">Todas as categorias</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {/* Ordenação */}
            {!showForm && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <label
                        htmlFor="product-sort"
                        className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#536B56]"
                    >
                        <ArrowUpDown size={17} className="text-[#829A83]" />
                        Ordenar por:
                    </label>

                    <select
                        id="product-sort"
                        value={sortOrder}
                        onChange={(event) =>
                            setSortOrder(event.target.value as SortOption)
                        }
                        className="w-full rounded-xl border border-[#E8E5DC] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20 sm:max-w-xs"
                    >
                        <option value="default">Padrão</option>
                        <option value="name-asc">Nome (A–Z)</option>
                        <option value="name-desc">Nome (Z–A)</option>
                        <option value="category">Categoria</option>
                        <option value="pending-desc">
                            Maior quantidade pendente
                        </option>
                        <option value="pending-asc">
                            Menor quantidade pendente
                        </option>
                    </select>
                </div>
            )}

            {/* Filtro de categoria ativo */}
            {categoryFilter && (
                <div className="flex flex-col gap-3 rounded-xl border border-[#DCE7D9] bg-[#EEF3EB] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-[#829A83]">
                            FILTRO ATIVO
                        </p>

                        <p className="mt-1 font-semibold text-[#536B56]">
                            Categoria: {categoryFilter}
                        </p>

                        <p className="text-xs text-gray-500">
                            Exibindo {filteredProducts.length} produto(s).
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setCategoryFilter(null)
                            onClearCategory()
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#829A83] bg-white px-3 py-2 text-sm font-medium text-[#536B56] transition hover:bg-[#F7F6F1] sm:w-auto"
                    >
                        <X size={16} />
                        Limpar categoria
                    </button>
                </div>
            )}

            {/* Indicadores */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                <div className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5">
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Produtos cadastrados
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#536B56]">
                        {stats.totalProducts}
                    </p>
                </div>

                <div className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5">
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Unidades desejadas
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#536B56]">
                        {stats.totalDesired}
                    </p>
                </div>

                <div className="col-span-2 min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:col-span-1 sm:p-5">
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Unidades adquiridas
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#829A83]">
                        {stats.totalAcquired}
                    </p>
                </div>
            </div>

            {/* Formulário */}
            {showForm ? (
                <section className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-6">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-[#536B56]">
                            {selectedProduct ? 'Editar produto' : 'Novo produto'}
                        </h2>

                        <p className="text-sm text-gray-500">
                            {selectedProduct
                                ? 'Atualize as informações deste produto.'
                                : 'Preencha os dados para adicionar ao seu enxoval.'}
                        </p>
                    </div>

                    <ProductForm
                        key={selectedProduct?.id ?? 'new-product'}
                        initialProduct={selectedProduct ?? undefined}
                        onSave={handleSave}
                        onCancel={handleCancel}
                    />
                </section>
            ) : (
                /* Lista de produtos */
                <section className="min-w-0 space-y-4">
                    <div className="flex items-center gap-2">
                        <Package
                            size={20}
                            className="shrink-0 text-[#829A83]"
                        />

                        <h2 className="text-base font-semibold text-[#536B56] sm:text-lg">
                            {categoryFilter
                                ? `Produtos de ${categoryFilter}`
                                : 'Produtos cadastrados'}
                        </h2>
                    </div>

                    {sortedProducts.length > 0 || products.length === 0 ? (
                        <ProductList
                            products={sortedProducts}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                        />
                    ) : (
                        <div className="rounded-2xl border border-[#E8E5DC] bg-white px-4 py-10 text-center">
                            <Search
                                size={30}
                                className="mx-auto mb-3 text-[#829A83]"
                            />

                            <h3 className="font-semibold text-[#536B56]">
                                Nenhum produto encontrado
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Tente buscar por outro nome ou limpar os filtros.
                            </p>

                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="mt-4 rounded-lg bg-[#EEF3EB] px-4 py-2 text-sm font-medium text-[#536B56] transition hover:bg-[#DCE7D9]"
                            >
                                Limpar busca e filtros
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    )
}

export default Products
