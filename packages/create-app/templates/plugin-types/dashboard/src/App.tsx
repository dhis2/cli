/**
 * Local development harness - NOT loaded by the Dashboard app.
 *
 * Renders Plugin.tsx with mocked props shaped like the ones the Dashboard app
 * passes. Change `mode` / `filters` below to check how the plugin reacts.
 */
import React, { FC, useCallback, useState } from 'react'
import classes from './App.module.css'
import Plugin from './Plugin'
import type {
    DashboardItemDetails,
    DashboardItemFilters,
    DashboardMode,
} from './types/plugin'

const mode: DashboardMode = 'view'

const filters: DashboardItemFilters = {
    ou: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone', path: '/ImspTQPwCqd' }],
    pe: [{ id: 'LAST_12_MONTHS', name: 'Last 12 months' }],
}

const App: FC = () => {
    const [details, setDetails] = useState<DashboardItemDetails>({})

    const setDashboardItemDetails = useCallback(
        (next: DashboardItemDetails) => {
            console.log('setDashboardItemDetails', next)
            // The Dashboard app merges partial updates
            setDetails((prev) => ({ ...prev, ...next }))
        },
        []
    )

    return (
        <div className={classes.harness}>
            <h2>{details.itemTitle ?? 'Dashboard plugin harness'}</h2>
            <div className={classes.pluginFrame}>
                <Plugin
                    dashboardItemId="mockDashItem"
                    // Dashboard app always passes {} in edit/new mode
                    dashboardItemFilters={mode === 'view' ? filters : {}}
                    dashboardMode={mode}
                    setDashboardItemDetails={setDashboardItemDetails}
                    cacheId="mockDashboard-mockDashItem"
                    isParentCached={false}
                />
            </div>
            <div className={classes.log}>
                {`item details: ${JSON.stringify(details)}`}
            </div>
        </div>
    )
}

export default App
