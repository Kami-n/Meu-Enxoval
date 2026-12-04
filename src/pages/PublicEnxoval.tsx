
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
    Heart,
    Package,
    RefreshCw,
    Gift,
    CheckCircle2,
    X,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

interface PublicProductSize {
    id: string
    size: string
    quantity: number
    acquired: number
    reserved: number
    available: number
}

interface PublicProduct {
    id: string
    name: string
    category: string
    trackingMode: 'sizes' | 'simple'
    quantity: number | null
    acquired: number
    reserved: number
    available: number
    sizes: PublicProductSize[]
}

interface ReservationFeedback {
    productId: string
    type: 'success' | 'error'
    message: string
}

function PublicEnxoval() {
    const [products, setProducts] = useState<PublicProduct[]>([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Todas')

    // Formulário de reserva
    const [activeProductId, setActiveProductId] = useState<string | null>(null)
    const [selectedSizeId, setSelectedSizeId] = useState('')
    const [giverName, setGiverName] = useState('')
    const [quantity, setQuantity] = useState('1')
    const [message, setMessage] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // Retorno da reserva
    const [reservationFeedback, setReservationFeedback] =
        useState<ReservationFeedback | null>(null)

    const loadProducts = useCallback(async (showLoading = true) => {
        if (showLoading) {
            setLoading(true)
        }

        setErrorMessage('')

        const { data, error } = await supabase.rpc('get_public_products')

        if (error) {
            console.error('Erro ao carregar lista pública:', error)

            if (showLoading) {
                setErrorMessage(
                    'Não foi possível carregar o enxoval. Tente novamente.'
                )
            }

            setLoading(false)
            return
        }

        setProducts((data ?? []) as PublicProduct[])
        setLoading(false)
    }, [])

    useEffect(() => {
        void loadProducts()
    }, [loadProducts])

    const totalProducts = products.length

    // Categorias disponíveis na lista
    const categories = [
        'Todas',
        ...Array.from(
            new Set(
                products
                    .map((product) => product.category)
                    .filter((category) => category.trim() !== '')
            )
        ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    ]

    // Produtos conforme a categoria selecionada
    const filteredProducts = selectedCategory === 'Todas'
        ? products
        : products.filter(
            (product) => product.category === selectedCategory
        )

    const totalAvailable = products.reduce((total, product) => {
        if (product.trackingMode === 'simple') {
            return total + product.available
        }

        return total + product.sizes.reduce(
            (sizeTotal, size) => sizeTotal + size.available,
            0
        )
    }, 0)

    // Produto selecionado para reserva
    const activeProduct = products.find(
        (product) => product.id === activeProductId
    )

    // Tamanho selecionado
    const activeSize = activeProduct?.trackingMode === 'sizes'
        ? activeProduct.sizes.find((size) => size.id === selectedSizeId)
        : null

    // Quantidade máxima disponível para a reserva
    const maxAvailable = !activeProduct
        ? 0
        : activeProduct.trackingMode === 'simple'
            ? activeProduct.available
            : activeSize?.available ?? 0

    // Abrir formulário de reserva
    function handleOpenReservation(product: PublicProduct) {
        const firstAvailableSize = product.sizes.find(
            (size) => size.available > 0
        )

        setActiveProductId(product.id)
        setSelectedSizeId(
            product.trackingMode === 'sizes'
                ? firstAvailableSize?.id ?? ''
                : ''
        )
        setGiverName('')
        setQuantity('1')
        setMessage('')
        setReservationFeedback(null)
    }

    // Fechar formulário
    function handleCloseReservation() {
        setActiveProductId(null)
        setSelectedSizeId('')
        setGiverName('')
        setQuantity('1')
        setMessage('')
    }

    // Enviar reserva ao Supabase
    async function handleSubmitReservation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!activeProduct) {
            return
        }

        if (!giverName.trim()) {
            setReservationFeedback({
                productId: activeProduct.id,
                type: 'error',
                message: 'Informe seu nome para continuar.',
            })
            return
        }

        if (
            activeProduct.trackingMode === 'sizes' &&
            !selectedSizeId
        ) {
            setReservationFeedback({
                productId: activeProduct.id,
                type: 'error',
                message: 'Selecione um tamanho disponível.',
            })
            return
        }

        const requestedQuantity = Number(quantity)

        if (
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity < 1
        ) {
            setReservationFeedback({
                productId: activeProduct.id,
                type: 'error',
                message: 'Informe uma quantidade válida.',
            })
            return
        }

        if (requestedQuantity > maxAvailable) {
            setReservationFeedback({
                productId: activeProduct.id,
                type: 'error',
                message: 'A quantidade escolhida não está mais disponível.',
            })
            return
        }

        setSubmitting(true)
        setReservationFeedback(null)

        try {
            const { error } = await supabase.rpc('reserve_gift', {
                p_product_id: activeProduct.id,
                p_product_size_id:
                    activeProduct.trackingMode === 'sizes'
                        ? selectedSizeId
                        : null,
                p_quantity: requestedQuantity,
                p_giver_name: giverName.trim(),
                p_message: message.trim() || null,
            })

            if (error) {
                console.error('Erro ao registrar reserva:', error)

                setReservationFeedback({
                    productId: activeProduct.id,
                    type: 'error',
                    message:
                        'Não foi possível realizar a reserva. A disponibilidade pode ter mudado. Atualize a lista e tente novamente.',
                })

                return
            }

            setReservationFeedback({
                productId: activeProduct.id,
                type: 'success',
                message: 'Presente reservado com sucesso! Muito obrigado pelo carinho!',
            })

            handleCloseReservation()

            // Atualizar disponibilidade sem recarregar a página inteira
            await loadProducts(false)
        } catch (error) {
            console.error('Erro inesperado ao reservar presente:', error)

            setReservationFeedback({
                productId: activeProduct.id,
                type: 'error',
                message: 'Ocorreu um erro inesperado. Tente novamente.',
            })
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F6F1] text-[#35483A]">

            {/* Cabeçalho */}
            <header className="border-b border-[#E5E8DF] bg-white">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-4 min-[400px]:flex-row min-[400px]:items-center min-[400px]:justify-between sm:px-8 sm:py-5">

                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9EFE5] sm:h-11 sm:w-11">
                            <Heart className="h-5 w-5 text-[#526B58]" />
                        </div>

                        <div className="min-w-0">
                            <h1 className="text-base font-semibold text-[#35483A] sm:text-lg">
                                Meu Enxoval
                            </h1>

                            <p className="text-xs text-[#788579]">
                                Enxoval do Ezequiel
                            </p>
                        </div>
                    </div>

                    <a
                        href="/"
                        className="inline-flex w-fit max-w-full items-center justify-center rounded-lg border border-[#E5E8DF] px-3 py-2 text-xs font-medium text-[#526B58] transition hover:bg-[#F7F8F4] min-[400px]:border-0 min-[400px]:px-0 min-[400px]:py-1 sm:text-sm"
                    >
                        Área administrativa
                    </a>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-10">

                {/* Apresentação */}
                <section className="mb-6 rounded-2xl bg-[#E9EFE5] px-4 py-8 text-center sm:mb-8 sm:rounded-3xl sm:px-10 sm:py-10">

                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white sm:h-14 sm:w-14">
                        <Gift className="h-6 w-6 text-[#526B58] sm:h-7 sm:w-7" />
                    </div>

                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#71816F] sm:text-sm sm:tracking-widest">
                        Uma lista feita com carinho
                    </p>

                    <h2 className="break-words text-2xl font-semibold leading-tight text-[#35483A] min-[400px]:text-3xl sm:text-4xl">
                        Enxoval do Ezequiel
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#657565] sm:text-base">
                        Estamos preparando tudo com muito carinho para a
                        chegada do Ezequiel. Se quiser participar desse
                        momento especial, fique à vontade para escolher
                        um presente da nossa lista.
                    </p>
                </section>

                {/* Carregamento */}
                {loading ? (
                    <div className="flex min-h-48 items-center justify-center">
                        <p className="text-sm text-[#71816F]">
                            Carregando o enxoval...
                        </p>
                    </div>

                ) : errorMessage ? (

                    /* Erro */
                    <div className="rounded-2xl border border-red-200 bg-white p-5 text-center sm:p-8">
                        <p className="text-sm text-red-700">
                            {errorMessage}
                        </p>

                        <button
                            type="button"
                            onClick={() => void loadProducts()}
                            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#526B58] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#405544]"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Tentar novamente
                        </button>
                    </div>

                ) : (
                    <>
                        {/* Indicadores */}
                        <section className="mb-7 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4">

                            <div className="min-w-0 rounded-xl border border-[#E5E8DF] bg-white p-3 sm:rounded-2xl sm:p-5">
                                <div className="mb-2 flex min-w-0 items-center gap-2 text-[#71816F]">
                                    <Package className="h-4 w-4 shrink-0" />

                                    <span className="text-[11px] font-medium leading-tight sm:text-xs">
                                        Produtos na lista
                                    </span>
                                </div>

                                <p className="text-2xl font-semibold text-[#35483A] sm:text-3xl">
                                    {totalProducts}
                                </p>
                            </div>

                            <div className="min-w-0 rounded-xl border border-[#E5E8DF] bg-white p-3 sm:rounded-2xl sm:p-5">
                                <div className="mb-2 flex min-w-0 items-center gap-2 text-[#71816F]">
                                    <Gift className="h-4 w-4 shrink-0" />

                                    <span className="text-[11px] font-medium leading-tight sm:text-xs">
                                        Itens disponíveis
                                    </span>
                                </div>

                                <p className="text-2xl font-semibold text-[#35483A] sm:text-3xl">
                                    {totalAvailable}
                                </p>
                            </div>
                        </section>

                        {/* Lista de presentes */}
                        <section>
                            <div className="mb-4 sm:mb-5">
                                <h3 className="text-lg font-semibold text-[#35483A] sm:text-xl">
                                    Nossa lista de presentes
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-[#788579] sm:text-sm">
                                    Confira os itens que fazem parte do enxoval.
                                </p>

                                {/* Filtros por categoria */}
                                {products.length > 0 && (
                                    <div className="mt-5">
                                        <p className="mb-2 text-xs font-medium text-[#788579]">
                                            Filtrar por categoria
                                        </p>

                                        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
                                            <div className="flex w-max gap-2">
                                                {categories.map((category) => (
                                                    <button
                                                        key={category}
                                                        type="button"
                                                        onClick={() => setSelectedCategory(category)}
                                                        className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                                                            selectedCategory === category
                                                                ? 'border-[#829A83] bg-[#829A83] text-white'
                                                                : 'border-[#E5E8DF] bg-white text-[#526B58] hover:bg-[#E9EFE5]'
                                                        }`}
                                                    >
                                                        {category}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <p className="mt-2 text-xs text-[#82917F]">
                                            {filteredProducts.length}{' '}
                                            {filteredProducts.length === 1
                                                ? 'produto encontrado'
                                                : 'produtos encontrados'}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {products.length === 0 ? (
                                <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6 text-center sm:p-10">
                                    <Package className="mx-auto mb-3 h-8 w-8 text-[#9BA99A]" />

                                    <p className="font-medium text-[#526B58]">
                                        A lista está sendo preparada.
                                    </p>

                                    <p className="mt-1 text-sm text-[#788579]">
                                        Em breve teremos novidades por aqui!
                                    </p>
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6 text-center">
                                    <Package className="mx-auto mb-3 h-8 w-8 text-[#9BA99A]" />

                                    <p className="font-medium text-[#526B58]">
                                        Nenhum produto nesta categoria.
                                    </p>

                                    <p className="mt-1 text-sm text-[#788579]">
                                        Escolha outra categoria para visualizar os presentes.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">

                                    {filteredProducts.map((product) => {
                                        const canReserve =
                                            product.trackingMode === 'simple'
                                                ? product.available > 0
                                                : product.sizes.some(
                                                    (size) => size.available > 0
                                                )

                                        const isFormOpen =
                                            activeProductId === product.id

                                        return (
                                            <article
                                                key={product.id}
                                                className="min-w-0 rounded-2xl border border-[#E5E8DF] bg-white p-4 shadow-sm sm:p-5"
                                            >
                                                {/* Nome do produto */}
                                                <div className="mb-4 flex min-w-0 items-start justify-between gap-3">

                                                    <div className="min-w-0 flex-1">
                                                        <span className="text-xs font-medium text-[#82917F]">
                                                            {product.category}
                                                        </span>

                                                        <h4 className="mt-1 break-words text-base font-semibold leading-snug text-[#35483A] sm:text-lg">
                                                            {product.name}
                                                        </h4>
                                                    </div>

                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E9EFE5] sm:h-10 sm:w-10">
                                                        <Gift className="h-5 w-5 text-[#526B58]" />
                                                    </div>
                                                </div>

                                                {/* Produto com quantidade simples */}
                                                {product.trackingMode === 'simple' ? (
                                                    <div className="min-w-0 space-y-3">

                                                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                                            <span className="text-[#788579]">
                                                                Disponíveis
                                                            </span>

                                                            <strong className="text-[#526B58]">
                                                                {product.available} de {product.quantity}
                                                            </strong>
                                                        </div>

                                                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF0EA]">
                                                            <div
                                                                className="h-full rounded-full bg-[#829B80]"
                                                                style={{
                                                                    width: `${
                                                                        product.quantity
                                                                            ? Math.min(
                                                                                100,
                                                                                ((product.acquired + product.reserved) / product.quantity) * 100
                                                                            )
                                                                            : 0
                                                                    }%`,
                                                                }}
                                                            />
                                                        </div>

                                                        {product.available === 0 && (
                                                            <p className="text-xs font-medium text-[#82917F]">
                                                                Quantidade completa
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (

                                                    /* Produto com tamanhos */
                                                    <div className="space-y-2">

                                                        {product.sizes.map((size) => (
                                                            <div
                                                                key={size.id}
                                                                className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F8F4] px-3 py-3"
                                                            >
                                                                <span className="text-sm font-medium text-[#526B58]">
                                                                    Tamanho {size.size}
                                                                </span>

                                                                <span className="text-right text-xs font-medium text-[#788579] sm:text-sm">
                                                                    {size.available} disponíveis
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Feedback da reserva */}
                                                {reservationFeedback?.productId === product.id && (
                                                    <div
                                                        className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${
                                                            reservationFeedback.type === 'success'
                                                                ? 'bg-[#E9EFE5] text-[#526B58]'
                                                                : 'bg-red-50 text-red-700'
                                                        }`}
                                                    >
                                                        {reservationFeedback.type === 'success' ? (
                                                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                                                        ) : (
                                                            <X className="mt-0.5 h-4 w-4 shrink-0" />
                                                        )}

                                                        <p>{reservationFeedback.message}</p>
                                                    </div>
                                                )}

                                                {/* Botão para reservar */}
                                                {!isFormOpen && canReserve && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenReservation(product)}
                                                        className="mt-4 w-full rounded-xl bg-[#829A83] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6F886F]"
                                                    >
                                                        Quero presentear
                                                    </button>
                                                )}

                                                {!canReserve && (
                                                    <p className="mt-4 rounded-xl bg-[#F7F8F4] px-3 py-3 text-center text-xs font-medium text-[#82917F]">
                                                        Todos os itens já foram reservados ou adquiridos 💚
                                                    </p>
                                                )}

                                                {/* Formulário de reserva */}
                                                {isFormOpen && (
                                                    <form
                                                        onSubmit={handleSubmitReservation}
                                                        className="mt-5 space-y-4 border-t border-[#E5E8DF] pt-5"
                                                    >
                                                        <div>
                                                            <h5 className="font-semibold text-[#526B58]">
                                                                Reservar presente
                                                            </h5>

                                                            <p className="mt-1 text-xs text-[#788579]">
                                                                Preencha os dados para reservar este item.
                                                            </p>
                                                        </div>

                                                        {/* Seleção de tamanho */}
                                                        {product.trackingMode === 'sizes' && (
                                                            <div>
                                                                <label
                                                                    htmlFor={`size-${product.id}`}
                                                                    className="mb-1.5 block text-sm font-medium text-[#526B58]"
                                                                >
                                                                    Tamanho
                                                                </label>

                                                                <select
                                                                    id={`size-${product.id}`}
                                                                    value={selectedSizeId}
                                                                    onChange={(event) => {
                                                                        setSelectedSizeId(event.target.value)
                                                                        setQuantity('1')
                                                                    }}
                                                                    required
                                                                    className="w-full rounded-xl border border-[#E5E8DF] bg-white px-3 py-3 text-sm text-[#35483A] outline-none focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20"
                                                                >
                                                                    <option value="">
                                                                        Selecione um tamanho
                                                                    </option>

                                                                    {product.sizes.map((size) => (
                                                                        <option
                                                                            key={size.id}
                                                                            value={size.id}
                                                                            disabled={size.available < 1}
                                                                        >
                                                                            {size.size} — {size.available} disponíveis
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                        )}

                                                        {/* Nome */}
                                                        <div>
                                                            <label
                                                                htmlFor={`giver-${product.id}`}
                                                                className="mb-1.5 block text-sm font-medium text-[#526B58]"
                                                            >
                                                                Seu nome
                                                            </label>

                                                            <input
                                                                id={`giver-${product.id}`}
                                                                type="text"
                                                                value={giverName}
                                                                onChange={(event) => setGiverName(event.target.value)}
                                                                placeholder="Como podemos te identificar?"
                                                                maxLength={100}
                                                                required
                                                                autoComplete="name"
                                                                className="w-full rounded-xl border border-[#E5E8DF] bg-white px-3 py-3 text-sm text-[#35483A] outline-none placeholder:text-[#A5AEA2] focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20"
                                                            />
                                                        </div>

                                                        {/* Quantidade */}
                                                        <div>
                                                            <label
                                                                htmlFor={`quantity-${product.id}`}
                                                                className="mb-1.5 block text-sm font-medium text-[#526B58]"
                                                            >
                                                                Quantidade
                                                            </label>

                                                            <input
                                                                id={`quantity-${product.id}`}
                                                                type="number"
                                                                min={1}
                                                                max={maxAvailable}
                                                                value={quantity}
                                                                onChange={(event) => setQuantity(event.target.value)}
                                                                required
                                                                disabled={maxAvailable < 1}
                                                                className="w-full rounded-xl border border-[#E5E8DF] bg-white px-3 py-3 text-sm text-[#35483A] outline-none focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20 disabled:bg-gray-100"
                                                            />

                                                            <p className="mt-1 text-xs text-[#788579]">
                                                                Máximo disponível: {maxAvailable}
                                                            </p>
                                                        </div>

                                                        {/* Mensagem opcional */}
                                                        <div>
                                                            <label
                                                                htmlFor={`message-${product.id}`}
                                                                className="mb-1.5 block text-sm font-medium text-[#526B58]"
                                                            >
                                                                Mensagem (opcional)
                                                            </label>

                                                            <textarea
                                                                id={`message-${product.id}`}
                                                                value={message}
                                                                onChange={(event) => setMessage(event.target.value)}
                                                                placeholder="Deixe uma mensagem carinhosa..."
                                                                maxLength={500}
                                                                rows={3}
                                                                className="w-full resize-y rounded-xl border border-[#E5E8DF] bg-white px-3 py-3 text-sm text-[#35483A] outline-none placeholder:text-[#A5AEA2] focus:border-[#829A83] focus:ring-2 focus:ring-[#829A83]/20"
                                                            />
                                                        </div>

                                                        {/* Ações */}
                                                        <div className="flex flex-col gap-2 min-[400px]:flex-row">
                                                            <button
                                                                type="submit"
                                                                disabled={submitting || maxAvailable < 1}
                                                                className="flex-1 rounded-xl bg-[#829A83] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6F886F] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {submitting
                                                                    ? 'Reservando...'
                                                                    : 'Confirmar reserva'}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={handleCloseReservation}
                                                                disabled={submitting}
                                                                className="rounded-xl border border-[#E5E8DF] px-4 py-3 text-sm font-medium text-[#526B58] transition-colors hover:bg-[#F7F8F4] disabled:opacity-50"
                                                            >
                                                                Voltar
                                                            </button>
                                                        </div>
                                                    </form>
                                                )}
                                            </article>
                                        )
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            {/* Rodapé */}
            <footer className="mt-8 border-t border-[#E5E8DF] bg-white px-4 py-6 text-center sm:mt-12 sm:px-5 sm:py-7">
                <p className="text-xs text-[#82917F]">
                    Feito com carinho para o Ezequiel 💚
                </p>
            </footer>
        </div>
    )
}

export default PublicEnxoval
