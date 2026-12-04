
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
    reserved: 'Reservado',
    received: 'Recebido',
    cancelled: 'Cancelado',
}

export default function Reservations({
                                         onRefreshProducts,
                                     }: ReservationsProps) {
    const [reservations, setReservations] = useState<Reservation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [processingId, setProcessingId] = useState<string | null>(null)
    const [statusFilter, setStatusFilter] = useState<
        ReservationStatus | 'all'
    >('all')

    const loadReservations = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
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
                console.error('Erro ao carregar reservas:', queryError)
                setError(
                    'Não foi possível carregar as reservas. Tente novamente.',
                )
                return
            }

            setReservations((data ?? []) as unknown as Reservation[])
        } catch (error) {
            console.error(
                'Erro inesperado ao carregar reservas:',
                error,
            )
            setError(
                'Ocorreu um erro ao carregar as reservas. Tente novamente.',
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadReservations()
    }, [loadReservations])

    const handleConfirm = async (reservation: Reservation) => {
        const confirmed = window.confirm(
            `Confirmar que o presente "${reservation.products.name}" foi recebido?`,
        )

        if (!confirmed) return

        setProcessingId(reservation.id)
        setError('')

        try {
            const { error: rpcError } = await supabase.rpc(
                'confirm_gift_received',
                {
                    p_reservation_id: reservation.id,
                },
            )

            if (rpcError) {
                console.error(
                    'Erro ao confirmar recebimento:',
                    rpcError,
                )
                setError(
                    'Não foi possível confirmar o recebimento. Tente novamente.',
                )
                return
            }

            await loadReservations()

            if (onRefreshProducts) {
                try {
                    await onRefreshProducts()
                } catch (refreshError) {
                    console.error(
                        'Erro ao atualizar produtos após confirmação:',
                        refreshError,
                    )
                    setError(
                        'O recebimento foi confirmado, mas não foi possível atualizar o enxoval. Atualize o painel.',
                    )
                }
            }
        } catch (error) {
            console.error(
                'Erro inesperado ao confirmar recebimento:',
                error,
            )
            setError(
                'Ocorreu um erro inesperado ao confirmar o recebimento.',
            )
        } finally {
            setProcessingId(null)
        }
    }

    const handleCancel = async (reservation: Reservation) => {
        const confirmed = window.confirm(
            `Deseja realmente cancelar a reserva de "${reservation.products.name}"?`,
        )

        if (!confirmed) return

        setProcessingId(reservation.id)
        setError('')

        try {
            const { error: rpcError } = await supabase.rpc(
                'cancel_gift_reservation',
                {
                    p_reservation_id: reservation.id,
                },
            )

            if (rpcError) {
                console.error(
                    'Erro ao cancelar reserva:',
                    rpcError,
                )
                setError(
                    'Não foi possível cancelar a reserva. Tente novamente.',
                )
                return
            }

            await loadReservations()
        } catch (error) {
            console.error(
                'Erro inesperado ao cancelar reserva:',
                error,
            )
            setError(
                'Ocorreu um erro inesperado ao cancelar a reserva.',
            )
        } finally {
            setProcessingId(null)
        }
    }

    const filteredReservations = reservations.filter((reservation) => {
        if (statusFilter === 'all') return true
        return reservation.status === statusFilter
    })

    const reservedCount = reservations.filter(
        (reservation) => reservation.status === 'reserved',
    ).length

    const receivedCount = reservations.filter(
        (reservation) => reservation.status === 'received',
    ).length

    const cancelledCount = reservations.filter(
        (reservation) => reservation.status === 'cancelled',
    ).length

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        })
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-[#354B3A]">
                        Reservas
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Acompanhe os presentes reservados para o enxoval.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadReservations()}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#526B55] transition hover:bg-[#F3F7F2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    Atualizar
                </button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <XCircle size={18} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                    type="button"
                    onClick={() => setStatusFilter('reserved')}
                    className={`rounded-2xl border p-4 text-left transition ${
                        statusFilter === 'reserved'
                            ? 'border-[#829A83] bg-[#F0F5EF]'
                            : 'border-[#E5EDE3] bg-white hover:bg-[#F8FAF7]'
                    }`}
                >
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock size={17} />
                        Reservados
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-[#526B55]">
                        {reservedCount}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => setStatusFilter('received')}
                    className={`rounded-2xl border p-4 text-left transition ${
                        statusFilter === 'received'
                            ? 'border-[#829A83] bg-[#F0F5EF]'
                            : 'border-[#E5EDE3] bg-white hover:bg-[#F8FAF7]'
                    }`}
                >
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CheckCircle2 size={17} />
                        Recebidos
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-[#526B55]">
                        {receivedCount}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => setStatusFilter('cancelled')}
                    className={`rounded-2xl border p-4 text-left transition ${
                        statusFilter === 'cancelled'
                            ? 'border-[#829A83] bg-[#F0F5EF]'
                            : 'border-[#E5EDE3] bg-white hover:bg-[#F8FAF7]'
                    }`}
                >
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <XCircle size={17} />
                        Cancelados
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-[#526B55]">
                        {cancelledCount}
                    </p>
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        statusFilter === 'all'
                            ? 'bg-[#526B55] text-white'
                            : 'bg-[#F0F5EF] text-[#526B55] hover:bg-[#E5EDE3]'
                    }`}
                >
                    Todas ({reservations.length})
                </button>

                {(
                    ['reserved', 'received', 'cancelled'] as const
                ).map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                            statusFilter === status
                                ? 'bg-[#526B55] text-white'
                                : 'bg-[#F0F5EF] text-[#526B55] hover:bg-[#E5EDE3]'
                        }`}
                    >
                        {statusLabels[status]}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
                    <RefreshCw size={18} className="animate-spin" />
                    Carregando reservas...
                </div>
            ) : filteredReservations.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DCE6DC] bg-white px-4 py-12 text-center">
                    <Gift
                        size={32}
                        className="mx-auto text-[#829A83]"
                    />
                    <h2 className="mt-3 font-medium text-[#526B55]">
                        Nenhuma reserva encontrada
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        {statusFilter === 'all'
                            ? 'Quando alguém reservar um presente, ele aparecerá aqui.'
                            : 'Não há reservas com este status.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredReservations.map((reservation) => (
                        <div
                            key={reservation.id}
                            className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-semibold text-[#354B3A]">
                                            {reservation.products.name}
                                        </h2>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                reservation.status === 'reserved'
                                                    ? 'bg-amber-50 text-amber-700'
                                                    : reservation.status === 'received'
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-gray-100 text-gray-600'
                                            }`}
                                        >
                                            {statusLabels[reservation.status]}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {reservation.products.category}
                                        {reservation.product_sizes?.size
                                            ? ` • Tamanho ${reservation.product_sizes.size}`
                                            : ''}
                                    </p>

                                    <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                        <div>
                                            <span className="text-gray-400">
                                                Quem presenteou
                                            </span>
                                            <p className="font-medium text-gray-700">
                                                {reservation.giver_name}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">
                                                Quantidade
                                            </span>
                                            <p className="font-medium text-gray-700">
                                                {reservation.quantity}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">
                                                Data da reserva
                                            </span>
                                            <p className="font-medium text-gray-700">
                                                {formatDate(reservation.created_at)}
                                            </p>
                                        </div>

                                        {reservation.received_at && (
                                            <div>
                                                <span className="text-gray-400">
                                                    Data do recebimento
                                                </span>
                                                <p className="font-medium text-gray-700">
                                                    {formatDate(reservation.received_at)}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {reservation.message && (
                                        <div className="mt-4 rounded-xl bg-[#F8FAF7] p-3">
                                            <span className="text-xs font-medium text-gray-400">
                                                Mensagem
                                            </span>
                                            <p className="mt-1 text-sm text-gray-600">
                                                {reservation.message}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {reservation.status === 'reserved' && (
                                    <div className="flex shrink-0 flex-col gap-2 sm:w-40">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                void handleConfirm(reservation)
                                            }
                                            disabled={processingId !== null}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#526B55] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#405743] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {processingId === reservation.id ? (
                                                <RefreshCw
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <CheckCircle2 size={16} />
                                            )}
                                            Confirmar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                void handleCancel(reservation)
                                            }
                                            disabled={processingId !== null}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <XCircle size={16} />
                                            Cancelar
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
