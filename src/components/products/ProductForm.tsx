
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'

import {
    productCategories,
    type Product,
    type ProductSize,
} from '../../types/Product'

interface ProductFormProps {
    onSave: (product: Product) => Promise<void>
    onCancel: () => void
    initialProduct?: Product
}

function ProductForm({ onSave, onCancel, initialProduct }: ProductFormProps) {
    const [name, setName] = useState(initialProduct?.name ?? '')
    const [category, setCategory] = useState(initialProduct?.category ?? 'Roupinhas')
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState('')

    const [trackingMode, setTrackingMode] = useState<'sizes' | 'simple'>(
        initialProduct?.trackingMode ?? 'sizes'
    )

    const [sizes, setSizes] = useState<ProductSize[]>(
        initialProduct?.sizes?.map((item) => ({ ...item })) ?? [
            {
                id: crypto.randomUUID(),
                size: '',
                quantity: 1,
                acquired: 0,
            },
        ]
    )

    const [quantity, setQuantity] = useState(initialProduct?.quantity ?? 1)
    const [acquired, setAcquired] = useState(initialProduct?.acquired ?? 0)
    const [notes, setNotes] = useState(initialProduct?.notes ?? '')

    function addSize() {
        setSizes((current) => [
            ...current,
            {
                id: crypto.randomUUID(),
                size: '',
                quantity: 1,
                acquired: 0,
            },
        ])
    }

    function updateSize(
        id: string,
        field: keyof ProductSize,
        value: string | number,
    ) {
        setSizes((current) =>
            current.map((item) =>
                item.id === id ? { ...item, [field]: value } : item,
            ),
        )
    }

    function removeSize(id: string) {
        setSizes((current) => current.filter((item) => item.id !== id))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSaveError('')

        if (isSaving) return

        if (!name.trim()) {
            setSaveError('Informe o nome do produto.')
            return
        }

        if (trackingMode === 'sizes') {
            if (sizes.length === 0) {
                setSaveError('Adicione pelo menos um tamanho.')
                return
            }

            const invalidSize = sizes.some(
                (item) =>
                    !item.size.trim() ||
                    !Number.isInteger(item.quantity) ||
                    !Number.isInteger(item.acquired) ||
                    item.quantity < 1 ||
                    item.acquired < 0 ||
                    item.acquired > item.quantity,
            )

            if (invalidSize) {
                setSaveError('Confira os tamanhos e as quantidades informadas.')
                return
            }
        } else if (
            !Number.isInteger(quantity) ||
            !Number.isInteger(acquired) ||
            quantity < 1 ||
            acquired < 0 ||
            acquired > quantity
        ) {
            setSaveError('Confira as quantidades informadas.')
            return
        }

        const product: Product = {
            id: initialProduct?.id ?? crypto.randomUUID(),
            name: name.trim(),
            category,
            trackingMode,
            ...(trackingMode === 'sizes'
                ? { sizes }
                : { quantity, acquired }),
            notes: notes.trim(),
            createdAt: initialProduct?.createdAt ?? new Date().toISOString(),
        }

        try {
            setIsSaving(true)
            await onSave(product)
        } catch (error) {
            console.error('Erro ao salvar produto:', error)

            setSaveError(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível salvar o produto. Tente novamente.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full min-w-0 space-y-5"
        >

            {/* Nome do produto */}
            <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nome do produto
                </label>

                <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ex.: Body manga curta"
                    className="w-full min-w-0 rounded-xl border border-gray-200 p-3 text-base outline-none focus:border-[#829A83]"
                    required
                    disabled={isSaving}
                />
            </div>

            {/* Categoria */}
            <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Categoria
                </label>

                <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="w-full min-w-0 rounded-xl border border-gray-200 p-3 text-base outline-none focus:border-[#829A83]"
                    disabled={isSaving}
                >
                    {productCategories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            {/* Controle de quantidade */}
            <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Controle de quantidade
                </label>

                <select
                    value={trackingMode}
                    onChange={(event) =>
                        setTrackingMode(event.target.value as 'sizes' | 'simple')
                    }
                    className="w-full min-w-0 rounded-xl border border-gray-200 p-3 text-base outline-none focus:border-[#829A83]"
                    disabled={isSaving}
                >
                    <option value="sizes">Por tamanho</option>
                    <option value="simple">Quantidade total</option>
                </select>
            </div>

            {/* Controle por tamanho */}
            {trackingMode === 'sizes' ? (
                <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-medium text-gray-700">
                            Tamanhos
                        </h3>

                        <button
                            type="button"
                            onClick={addSize}
                            disabled={isSaving}
                            className="flex items-center gap-1 text-sm font-medium text-[#829A83] hover:text-[#536B56] disabled:opacity-50"
                        >
                            <Plus size={16} />
                            Adicionar tamanho
                        </button>
                    </div>

                    {sizes.map((item) => (
                        <div
                            key={item.id}
                            className="grid min-w-0 grid-cols-2 items-end gap-3 rounded-xl border border-gray-100 bg-[#FAFAF8] p-3 sm:grid-cols-12 sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0"
                        >
                            {/* Tamanho */}
                            <div className="col-span-2 min-w-0 sm:col-span-4">
                                <label className="mb-1 block text-xs text-gray-500">
                                    Tamanho
                                </label>

                                <input
                                    value={item.size}
                                    onChange={(event) =>
                                        updateSize(item.id, 'size', event.target.value)
                                    }
                                    placeholder="Ex.: RN"
                                    className="w-full min-w-0 rounded-lg border border-gray-200 bg-white p-3 text-base sm:p-2"
                                    required
                                    disabled={isSaving}
                                />
                            </div>

                            {/* Quantidade desejada */}
                            <div className="col-span-1 min-w-0 sm:col-span-3">
                                <label className="mb-1 block text-xs text-gray-500">
                                    Desejado
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={item.quantity}
                                    onChange={(event) =>
                                        updateSize(item.id, 'quantity', Number(event.target.value))
                                    }
                                    className="w-full min-w-0 rounded-lg border border-gray-200 bg-white p-3 text-base sm:p-2"
                                    disabled={isSaving}
                                />
                            </div>

                            {/* Quantidade adquirida */}
                            <div className="col-span-1 min-w-0 sm:col-span-3">
                                <label className="mb-1 block text-xs text-gray-500">
                                    Adquirido
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    max={item.quantity}
                                    step="1"
                                    value={item.acquired}
                                    onChange={(event) =>
                                        updateSize(item.id, 'acquired', Number(event.target.value))
                                    }
                                    className="w-full min-w-0 rounded-lg border border-gray-200 bg-white p-3 text-base sm:p-2"
                                    disabled={isSaving}
                                />
                            </div>

                            {/* Remover tamanho */}
                            <div className="col-span-2 flex justify-end sm:col-span-2 sm:justify-center">
                                <button
                                    type="button"
                                    onClick={() => removeSize(item.id)}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 rounded-lg p-2 text-sm text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                    aria-label="Remover tamanho"
                                >
                                    <Trash2 size={18} />
                                    <span className="sm:hidden">
                                        Remover tamanho
                                    </span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* Controle por quantidade total */
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Quantidade desejada
                        </label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={quantity}
                            onChange={(event) => setQuantity(Number(event.target.value))}
                            className="w-full min-w-0 rounded-xl border border-gray-200 p-3 text-base"
                            disabled={isSaving}
                        />
                    </div>

                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Quantidade adquirida
                        </label>

                        <input
                            type="number"
                            min="0"
                            max={quantity}
                            step="1"
                            value={acquired}
                            onChange={(event) => setAcquired(Number(event.target.value))}
                            className="w-full min-w-0 rounded-xl border border-gray-200 p-3 text-base"
                            disabled={isSaving}
                        />
                    </div>
                </div>
            )}

            {/* Observações */}
            <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Observações
                </label>

                <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Informações adicionais sobre o produto..."
                    rows={3}
                    className="w-full min-w-0 resize-y rounded-xl border border-gray-200 p-3 text-base outline-none focus:border-[#829A83]"
                    disabled={isSaving}
                />
            </div>

            {/* Mensagem de erro */}
            {saveError && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                    {saveError}
                </p>
            )}

            {/* Botões */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSaving}
                    className="w-full rounded-xl border border-gray-200 px-5 py-3 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full rounded-xl bg-[#829A83] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6F896F] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    {isSaving ? 'Salvando...' : 'Salvar produto'}
                </button>
            </div>
        </form>
    )
}

export default ProductForm
