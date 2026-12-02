
import { Package, Trash2, Pencil } from 'lucide-react'
import type { Product } from '../../types/Product'

interface ProductListProps {
    products: Product[]
    onDelete: (id: string) => void
    onEdit: (product: Product) => void
}

function ProductList({ products, onDelete, onEdit }: ProductListProps) {
    if (products.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-[#D8DED4] bg-white p-6 text-center sm:p-10">
                <Package size={36} className="mx-auto mb-3 text-[#829A83]" />

                <h3 className="font-semibold text-[#536B56]">
                    Seu enxoval ainda está vazio
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Comece adicionando os primeiros produtos do Ezequiel.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white">
            <div className="divide-y divide-[#F1EFEA]">
                {products.map((product) => {
                    const desired =
                        product.trackingMode === 'sizes'
                            ? (product.sizes ?? []).reduce(
                                (total, item) => total + item.quantity,
                                0,
                            )
                            : product.quantity ?? 0

                    const acquired =
                        product.trackingMode === 'sizes'
                            ? (product.sizes ?? []).reduce(
                                (total, item) => total + item.acquired,
                                0,
                            )
                            : product.acquired ?? 0

                    const percentage =
                        desired > 0
                            ? Math.min(100, Math.round((acquired / desired) * 100))
                            : 0

                    return (
                        <article
                            key={product.id}
                            className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-start md:justify-between"
                        >
                            {/* Informações do produto */}
                            <div className="min-w-0 flex-1">
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <h3 className="min-w-0 break-words font-semibold text-[#536B56]">
                                        {product.name}
                                    </h3>

                                    <span className="max-w-full rounded-full bg-[#F0F3EC] px-3 py-1 text-xs text-[#657D66]">
                                        {product.category}
                                    </span>
                                </div>

                                {/* Tamanhos */}
                                {product.trackingMode === 'sizes' ? (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {(product.sizes ?? []).map((item) => (
                                            <span
                                                key={item.id}
                                                className="rounded-lg bg-[#F7F6F1] px-3 py-2 text-xs text-gray-600"
                                            >
                                                {item.size}: {item.acquired}/{item.quantity}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-gray-500">
                                        Quantidade: {acquired}/{desired}
                                    </p>
                                )}

                                {/* Progresso */}
                                <div className="mt-4 w-full max-w-md">
                                    <div className="mb-1 flex justify-between gap-2 text-xs text-gray-500">
                                        <span>Progresso de aquisição</span>
                                        <span className="shrink-0 font-medium">
                                            {percentage}%
                                        </span>
                                    </div>

                                    <div
                                        className="h-2 w-full overflow-hidden rounded-full bg-[#EAEDE7]"
                                        role="progressbar"
                                        aria-valuenow={percentage}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-label={`Progresso de aquisição de ${product.name}`}
                                    >
                                        <div
                                            className="h-full rounded-full bg-[#829A83] transition-all"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Observações */}
                                {product.notes && (
                                    <p className="mt-3 break-words text-sm text-gray-500">
                                        <span className="font-medium">Observações:</span>{' '}
                                        {product.notes}
                                    </p>
                                )}
                            </div>

                            {/* Ações */}
                            <div className="flex w-full items-center justify-end gap-2 border-t border-gray-100 pt-3 md:w-auto md:shrink-0 md:justify-start md:border-0 md:pt-0">
                                <button
                                    type="button"
                                    onClick={() => onEdit(product)}
                                    aria-label={`Editar ${product.name}`}
                                    title="Editar produto"
                                    className="flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg p-2 text-[#657D66] transition hover:bg-[#F0F3EC]"
                                >
                                    <Pencil size={18} />
                                    <span className="text-sm md:hidden">
                                        Editar
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => onDelete(product.id)}
                                    aria-label={`Excluir ${product.name}`}
                                    title="Excluir produto"
                                    className="flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                                >
                                    <Trash2 size={18} />
                                    <span className="text-sm md:hidden">
                                        Excluir
                                    </span>
                                </button>
                            </div>
                        </article>
                    )
                })}
            </div>
        </div>
    )
}

export default ProductList
