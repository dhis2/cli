import i18n from '@dhis2/d2-i18n'
import {
    Button,
    ButtonStrip,
    Table,
    TableBody,
    TableCell,
    TableCellHead,
    TableHead,
    TableRow,
    TableRowHead,
} from '@dhis2/ui'
import React, { FC, useState } from 'react'
import type { BulkDataEntryPluginProps } from './types/plugin'

const Plugin: FC<BulkDataEntryPluginProps> = ({
    configKey,
    trackedEntityIds = [],
    onComplete,
    onDefer,
}) => {
    const [completing, setCompleting] = useState(false)

    const complete = async () => {
        setCompleting(true)
        try {
            // Save your bulk changes here, then hand control back to Capture
            await onComplete()
        } finally {
            setCompleting(false)
        }
    }

    return (
        <div style={{ padding: 16 }}>
            <h2>{i18n.t('Bulk data entry')}</h2>
            <p>{i18n.t('Configuration: {{configKey}}', { configKey })}</p>
            <Table>
                <TableHead>
                    <TableRowHead>
                        <TableCellHead>
                            {i18n.t('Tracked entity ({{count}})', {
                                count: trackedEntityIds.length,
                            })}
                        </TableCellHead>
                    </TableRowHead>
                </TableHead>
                <TableBody>
                    {trackedEntityIds.map((id) => (
                        <TableRow key={id}>
                            <TableCell>{id}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <ButtonStrip>
                <Button primary loading={completing} onClick={complete}>
                    {i18n.t('Complete')}
                </Button>
                <Button secondary disabled={completing} onClick={onDefer}>
                    {i18n.t('Continue later')}
                </Button>
            </ButtonStrip>
        </div>
    )
}

export default Plugin
