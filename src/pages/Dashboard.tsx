
import {
    Package,
    CheckCircle2,
    Clock,
    ClipboardList,
} from 'lucide-react'

import { calculateProductStats } from '../utils/productStats'
import type { Product } from '../types/Product'

interface DashboardProps {
    products: Product[]
    onSelectCategory: (category: string) => void
    onSelectProduct: (productId: string) => void
}

interface DonutChartProps {
    percentage: number
    size?: 'large' | 'small'
}

function DonutChart({
                        percentage,
                        size = 'small',
                    }: DonutChartProps) {
    const safePercentage = Math.min(
        100,
        Math.max(0, percentage)
    )

    const isLarge = size === 'large'

    return (
        <div
            className={`relative shrink-0 rounded-full ${
                isLarge
                    ? 'h-28 w-28 sm:h-36 sm:w-36'
                    : 'h-20 w-20 sm:h-24 sm:w-24'
            }`}
            style={{
                background: `conic-gradient(
                    #829A83 0% ${safePercentage}%,
                    #E5EDE3 ${safePercentage}% 100%
                )`,
            }}
            role="img"
            aria-label={`${safePercentage}% concluído`}
        >
            <div
                className={`absolute flex items-center justify-center rounded-full bg-white ${
                    isLarge ? 'inset-3 sm:inset-4' : 'inset-2 sm:inset-3'
                }`}
            >
                <span
                    className={`font-semibold text-[#536B56] ${
                        isLarge
                            ? 'text-xl sm:text-2xl'
                            : 'text-base sm:text-lg'
                    }`}
                >
                    {safePercentage}%
                </span>
            </div>
        </div>
    )
}

function Dashboard({
                       products,
                       onSelectCategory,
                       onSelectProduct,
                   }: DashboardProps) {
    const stats = calculateProductStats(products)

    function getPendingQuantity(product: Product) {
        if (product.trackingMode === 'sizes') {
            return (product.sizes ?? []).reduce(
                (total, size) =>
                    total + Math.max(0, size.quantity - size.acquired),
                0
            )
        }

        return Math.max(
            0,
            (product.quantity ?? 0) - (product.acquired ?? 0)
        )
    }

    const pendingProducts = products
        .map((product) => ({
            ...product,
            pending: getPendingQuantity(product),
        }))
        .filter((product) => product.pending > 0)

    const cards = [
        {
            title: 'Produtos cadastrados',
            value: stats.totalProducts,
            icon: Package,
        },
        {
            title: 'Unidades desejadas',
            value: stats.totalDesired,
            icon: ClipboardList,
        },
        {
            title: 'Unidades adquiridas',
            value: stats.totalAcquired,
            icon: CheckCircle2,
        },
        {
            title: 'Unidades pendentes',
            value: stats.totalPending,
            icon: Clock,
        },
    ]

    return (
        <div className="w-full min-w-0 space-y-5 sm:space-y-6">

            {/* Título */}
            <div>
                <h1 className="text-xl font-semibold text-[#536B56] sm:text-2xl">
                    Dashboard
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Acompanhe o progresso do enxoval do Ezequiel.
                </p>
            </div>

            {/* Indicadores gerais */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {cards.map((card) => {
                    const Icon = card.icon

                    return (
                        <div
                            key={card.title}
                            className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-3 sm:p-5"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <p className="text-xs leading-snug text-gray-500 sm:text-sm">
                                    {card.title}
                                </p>

                                <Icon
                                    size={19}
                                    className="shrink-0 text-[#829A83]"
                                />
                            </div>

                            <p className="mt-3 text-xl font-semibold text-[#536B56] sm:text-2xl">
                                {card.value}
                            </p>
                        </div>
                    )
                })}
            </div>

            {/* Gráficos */}
            <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Progresso geral */}
                <section className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5">
                    <h2 className="font-semibold text-[#536B56]">
                        Progresso geral do enxoval
                    </h2>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-5 sm:gap-6">
                        <DonutChart
                            percentage={stats.percentage}
                            size="large"
                        />

                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="h-3 w-3 shrink-0 rounded-full bg-[#829A83]" />

                                <div>
                                    <p className="text-sm font-medium text-gray-700">
                                        Adquiridos
                                    </p>

                                    <p className="text-sm text-gray-500">
                                        {stats.totalAcquired} unidades
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="h-3 w-3 shrink-0 rounded-full bg-[#E5EDE3]" />

                                <div>
                                    <p className="text-sm font-medium text-gray-700">
                                        Pendentes
                                    </p>

                                    <p className="text-sm text-gray-500">
                                        {stats.totalPending} unidades
                                    </p>
                                </div>
                            </div>

                            <p className="text-xs text-gray-400">
                                Total de {stats.totalDesired} unidades desejadas
                            </p>
                        </div>
                    </div>
                </section>

                {/* Progresso por categoria */}
                <section className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5">
                    <div>
                        <h2 className="font-semibold text-[#536B56]">
                            Progresso por categoria
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                            Clique em uma categoria para visualizar seus produtos.
                        </p>
                    </div>

                    {stats.categories.length === 0 ? (
                        <p className="mt-4 text-sm text-gray-500">
                            Cadastre produtos para acompanhar o progresso das categorias.
                        </p>
                    ) : (
                        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4">
                            {stats.categories.map((category) => (
                                <button
                                    key={category.category}
                                    type="button"
                                    onClick={() => onSelectCategory(category.category)}
                                    className="flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 transition hover:bg-[#F7F6F1] focus:outline-none focus:ring-2 focus:ring-[#829A83] sm:p-3"
                                    title={`Ver produtos de ${category.category}`}
                                >
                                    <DonutChart
                                        percentage={category.percentage}
                                    />

                                    <p className="w-full break-words text-center text-xs font-medium text-[#536B56] sm:text-sm">
                                        {category.category}
                                    </p>

                                    <p className="text-center text-[11px] text-gray-400 sm:text-xs">
                                        {category.acquired} de {category.desired} unidades
                                    </p>

                                    <span className="hidden text-xs font-medium text-[#829A83] group-hover:opacity-100 sm:inline">
                                        Ver produtos →
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Itens pendentes */}
            <section className="min-w-0 rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5">
                <h2 className="font-semibold text-[#536B56]">
                    Itens que precisam de atenção
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                    Clique em um item para abrir sua edição.
                </p>

                {pendingProducts.length === 0 ? (
                    <p className="mt-4 text-sm text-gray-500">
                        Nenhum item pendente. Seu enxoval está completo!
                    </p>
                ) : (
                    <div className="mt-4 space-y-3">
                        {pendingProducts.map((product) => (
                            <button
                                key={product.id}
                                type="button"
                                onClick={() => onSelectProduct(product.id)}
                                className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl bg-[#F7F6F1] p-3 text-left transition hover:bg-[#EEF3EB] focus:outline-none focus:ring-2 focus:ring-[#829A83] sm:gap-3 sm:p-4"
                                title={`Editar ${product.name}`}
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-[#536B56]">
                                        {product.name}
                                    </p>

                                    <p className="truncate text-xs text-gray-500">
                                        {product.category}
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                                    <span className="text-xs font-semibold text-[#829A83] sm:text-sm">
                                        {product.pending} pendentes
                                    </span>

                                    <span className="text-[#829A83]">
                                        →
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

export default Dashboard
