import i18n from '@dhis2/d2-i18n'
import { Tag } from '@dhis2/ui'
import React, { FC, useEffect } from 'react'
import type { DashboardPluginProps } from './types/plugin'

const Plugin: FC<DashboardPluginProps> = ({
    dashboardItemId,
    dashboardItemFilters,
    dashboardMode,
    setDashboardItemDetails,
}) => {
    useEffect(() => {
        setDashboardItemDetails({
            itemTitle: i18n.t('My dashboard plugin'),
            // Appended to the app's launch URL for "Open in app"
            appUrl: `#/items/${dashboardItemId}`,
        })
    }, [dashboardItemId, setDashboardItemDetails])

    const filters = Object.entries(dashboardItemFilters)

    return (
        <div style={{ padding: 8 }}>
            <p>
                {i18n.t('Mode')}: <Tag>{dashboardMode}</Tag>
            </p>
            {dashboardMode === 'edit' || dashboardMode === 'new' ? (
                <p>{i18n.t('Configure this item here.')}</p>
            ) : filters.length === 0 ? (
                <p>{i18n.t('No dashboard filters applied')}</p>
            ) : (
                <ul>
                    {filters.map(([dimension, items]) => (
                        <li key={dimension}>
                            <strong>{dimension}</strong>:{' '}
                            {items.map((item) => item.name).join(', ')}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default Plugin
