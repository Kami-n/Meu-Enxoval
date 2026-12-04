import type { Product} from "../types/Product.ts";

export interface CategoryStats {
    category: string
    desired: number
    acquired: number
    pending: number
    percentage: number
}

export interface ProductStats {
    totalProducts: number
    totalDesired: number
    totalAcquired: number
    totalPending: number
    percentage: number
    categories: CategoryStats[]
}

export function calculateProductStats(
    products: Product[],) : ProductStats{

    const stats: ProductStats = {
        totalProducts: products.length,
        totalDesired: 0,
        totalAcquired: 0,
        totalPending: 0,
        percentage: 0,
        categories: [],
    }

    const categories = new Map<string, CategoryStats>()

    products.forEach((product) => {
        let desired = 0
        let acquired = 0

        if (product.trackingMode === 'sizes') {
            desired = (product.sizes ?? []).reduce((sum, item) => sum + item.quantity, 0,)
            acquired = (product.sizes ?? []).reduce((sum, item) => sum + item.acquired, 0,)
        } else {
            desired = product.quantity ?? 0
            acquired = product.acquired ?? 0
        }

        const pending = Math.max(0, desired - acquired)

        stats.totalDesired += desired
        stats.totalAcquired += acquired

        const current = categories.get(product.category) ?? {
            category: product.category,
            desired: 0,
            acquired: 0,
            pending: 0,
            percentage: 0,
        }

        current.desired += desired
        current.acquired += acquired
        current.pending += pending

        categories.set(product.category, current)
    })

    stats.totalPending = Array.from(categories.values()).reduce((sum, category) => sum + category.pending,
        0,)
    stats.percentage = stats.totalDesired > 0 ? Math.round((stats.totalAcquired / stats.totalDesired) * 100,) : 0
    stats.categories = Array.from(categories.values()).map((category) =>
        ({...category, percentage: category.desired > 0 ? Math.round((category.acquired / category.desired) * 100,) : 0,}))
        .sort((a, b) => b.desired - a.desired)

    return stats
}