
import { useCallback, useEffect, useState } from 'react'
import {
    CheckCircle2,
    Clock,
    Gift,
    RefreshCw,
    XCircle,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

type ReservationStatus = 'reserved' | 'received' | 'cancelled'
type StatusFilter = 'all' | ReservationStatus

interface Reservation {
    id: string
    product_id: string
    product_size_id: string | null
    quantity: number
    giver_name: string
    message: string | null
    status: ReservationStatus
    created_at: string
    received_at: string | null
    products: {
        name: string
        category: string
    }
    product_sizes: {
        size: string
    } | null
}

interface ReservationsProps {
    onRefreshProducts?: () => Promise<void>
}

const statusLabels: Record<ReservationStatus, string> = {
    reserved: 'Pendente',
    received: 'Recebido',
    cancelled: 'Cancelado',
}

function Reservations({ onRefreshProducts }: ReservationsProps) {
    const [reservations, setReservations] = useState<Reservation[]>([])
    const [filter, setFilter] = useState<StatusFilter>('all')
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState<string | null>(null)
    const [error, setError] = useState('')

    const loadReservations = useCallback(async () => {
        setLoading(true)
        setError('')

        const { data, error: queryError } = await supabase
            .from('reservations')
            .select(`
                id,
                product_id,
                product_size_id,
                quantity,
                giver_name,
                message,
                status,
                created_at,
                received_at,
                products!inner (
                    name,
                    category
                ),
                product_sizes (
                    size
                )
            `)
            .order('created_at', { ascending: false })

        if (queryError) {
            setError('Não foi possível carregar as reservas. Tente novamente.')
            console.error('Erro ao carregar reservas:', queryError)
            setReservations([])
        } else {
            setReservations((data ?? []) as unknown as Reservation[])
        }

        setLoading(false)
    }, [])

    useEffect(() => {
        void loadReservations()
    }, [loadReservations])

    async function handleConfirm(id: string) {
        const confirmed = window.confirm(
            'Confirma que este presente foi recebido? Essa ação atualizará a quantidade adquirida no enxoval.'
        )

        if (!confirmed) return

        setProcessingId(id)
        setError('')

        const { error: rpcError } = await supabase.rpc(
            'confirm_gift_received',
            {
                p_reservation_id: id,
            }
        )

        if (rpcError) {
            console.error('Erro ao confirmar recebimento:', rpcError)
            setError(rpcError.message || 'Não foi possível confirmar o recebimento.')
            setProcessingId(null)
            return
        }

        await loadReservations()
        await onRefreshProducts?.()
        setProcessingId(null)
    }

    async function handleCancel(id: string) {
        const confirmed = window.confirm(
            'Deseja cancelar esta reserva? A quantidade reservada será liberada.'
        )

        if (!confirmed) return

        setProcessingId(id)
        setError('')

        const { error: rpcError } = await supabase.rpc(
            'cancel_gift_reservation',
            {
                p_reservation_id: id,
            }
        )

        if (rpcError) {
            console.error('Erro ao cancelar reserva:', rpcError)
            setError(
                rpcError.message || 'Não foi possível cancelar a reserva.'
            )
            setProcessingId(null)
            return
        }

        await loadReservations()
        setProcessingId(null)
    }

    const filteredReservations = reservations.filter((reservation) => {
        return filter === 'all' || reservation.status === filter
    })

    const pendingCount = reservations.filter(
        (reservation) => reservation.status === 'reserved'
    ).length

    const receivedCount = reservations.filter(
        (reservation) => reservation.status === 'received'
    ).length

    const cancelledCount = reservations.filter(
        (reservation) => reservation.status === 'cancelled'
    ).length

    function formatDate(date: string) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(date))
    }

    function getStatusStyle(status: ReservationStatus) {
        switch (status) {
            case 'reserved':
                return 'bg-amber-50 text-amber-700'
            case 'received':
                return 'bg-[#E5EDE3] text-[#536B56]'
            case 'cancelled':
                return 'bg-gray-100 text-gray-500'
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-semibold text-[#536B56]">
                        Reservas
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Acompanhe os presentes reservados para o Ezequiel.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadReservations()}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-[#F4F5F0] disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Atualizar
                </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8E5DC] bg-white p-4">
                    <div className="flex items-center gap-2 text-amber-600">
                        <Clock size={19} />
                        <span className="text-sm">Pendentes</span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-gray-800">
                        {pendingCount}
                    </p>
                </div>

                <div className="rounded-2xl border border-[#E8E5DC] bg-white p-4">
                    <div className="flex items-center gap-2 text-[#829A83]">
                        <CheckCircle2 size={19} />
                        <span className="text-sm">Recebidos</span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-gray-800">
                        {receivedCount}
                    </p>
                </div>

                <div className="rounded-2xl border border-[#E8E5DC] bg-white p-4">
                    <div className="flex items-center gap-2 text-gray-500">
                        <XCircle size={19} />
                        <span className="text-sm">Cancelados</span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-gray-800">
                        {cancelledCount}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {([
                    ['all', 'Todas'],
                    ['reserved', 'Pendentes'],
                    ['received', 'Recebidos'],
                    ['cancelled', 'Cancelados'],
                ] as const).map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => setFilter(value)}
                        className={`rounded-xl px-4 py-2 text-sm transition-colors ${
                            filter === value
                                ? 'bg-[#829A83] font-medium text-white'
                                : 'bg-white text-gray-500 hover:bg-[#F4F5F0]'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="rounded-2xl border border-[#E8E5DC] bg-white p-10 text-center text-sm text-gray-500">
                    Carregando reservas...
                </div>
            ) : filteredReservations.length === 0 ? (
                <div className="rounded-2xl border border-[#E8E5DC] bg-white px-5 py-12 text-center">
                    <Gift className="mx-auto mb-3 text-[#829A83]" size={34} />
                    <h3 className="font-medium text-gray-700">
                        Nenhuma reserva encontrada
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        As reservas aparecerão aqui quando alguém escolher um presente.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredReservations.map((reservation) => (
                        <article
                            key={reservation.id}
                            className="rounded-2xl border border-[#E8E5DC] bg-white p-4 sm:p-5"
                        >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-semibold text-gray-800">
                                            {reservation.giver_name}
                                        </h3>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(reservation.status)}`}
                                        >
                                            {statusLabels[reservation.status]}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-sm font-medium text-[#536B56]">
                                        {reservation.products?.name ?? 'Produto não encontrado'}
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {reservation.products?.category}
                                        {reservation.product_sizes?.size
                                            ? ` · Tamanho ${reservation.product_sizes.size}`
                                            : ''}
                                        {' · '}
                                        Quantidade: {reservation.quantity}
                                    </p>

                                    <p className="mt-2 text-xs text-gray-400">
                                        Reserva feita em {formatDate(reservation.created_at)}
                                    </p>

                                    {reservation.received_at && (
                                        <p className="mt-1 text-xs text-[#829A83]">
                                            Recebido em {formatDate(reservation.received_at)}
                                        </p>
                                    )}
                                </div>

                                {reservation.status === 'reserved' && (
                                    <div className="flex flex-wrap gap-2 sm:shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => void handleConfirm(reservation.id)}
                                            disabled={processingId !== null}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-[#829A83] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6F886F] disabled:opacity-50"
                                        >
                                            <CheckCircle2 size={16} />
                                            Confirmar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => void handleCancel(reservation.id)}
                                            disabled={processingId !== null}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                                        >
                                            <XCircle size={16} />
                                            Cancelar
                                        </button>
                                    </div>
                                )}
                            </div>

                            {reservation.message && (
                                <div className="mt-4 rounded-xl bg-[#F7F8F4] p-3">
                                    <p className="text-xs font-medium text-gray-500">
                                        Mensagem
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
                                        {reservation.message}
                                    </p>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    )
}

export default Reservations
