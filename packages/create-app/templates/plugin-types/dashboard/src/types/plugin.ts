/**
 * Props passed by the Dashboard app to a dashboard plugin.
 *
 * Source of truth: dhis2/dashboard-app
 *   src/components/Item/AppItem/Item.jsx (props passed to <Plugin>)
 *   src/modules/dashboardModes.js
 *   src/components/Item/AppItem/itemDetailsReducer.js
 *   src/reducers/itemFilters.js
 */

/** A selected item for one dimension in the dashboard filter bar */
export type DashboardFilterItem = {
    id: string
    name: string
    /** Present for org units, e.g. '/ImspTQPwCqd/O6uvpzGd5pu' */
    path?: string
}

/**
 * Active dashboard filters keyed by dimension id: 'ou', 'pe', or a dynamic
 * dimension id. Always `{}` in 'edit' and 'new' modes.
 */
export type DashboardItemFilters = Record<string, DashboardFilterItem[]>

export type DashboardMode = 'view' | 'edit' | 'new' | 'print' | 'print-layout'

export type DashboardItemDetails = {
    /** Overrides the item title shown in the dashboard item header */
    itemTitle?: string
    /**
     * Appended to the app's launch URL for the "Open in app" link. Recomputed
     * on every call: omitting it resets the link to the bare launch URL. If the
     * app has no `app` entry point there is no launch URL and no link.
     */
    appUrl?: string
    /** Called when the item is removed from the dashboard (cannot prevent removal) */
    onRemove?: () => void
}

export type DashboardPluginProps = {
    /** Unique per dashboard item - use it to store per-item configuration */
    dashboardItemId: string
    dashboardItemFilters: DashboardItemFilters
    dashboardMode: DashboardMode
    /** Merges into the current details (but see `appUrl`) */
    setDashboardItemDetails: (details: DashboardItemDetails) => void
    /** `${dashboardId}-${itemId}`; useful as a cache key */
    cacheId: string
    /** true when the parent dashboard has been made available offline */
    isParentCached: boolean
}
