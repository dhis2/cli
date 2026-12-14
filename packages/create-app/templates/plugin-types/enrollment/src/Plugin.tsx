import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    Button,
    CircularLoader,
    NoticeBox,
    Table,
    TableBody,
    TableCell,
    TableRow,
} from '@dhis2/ui'
import React, { FC } from 'react'
import type { EnrollmentPluginProps } from './types/plugin'

type Attribute = { attribute: string; displayName: string; value: string }

type QueryResult = {
    trackedEntity: { attributes: Attribute[] }
}

const query = {
    trackedEntity: {
        resource: 'tracker/trackedEntities',
        id: ({ teiId }: { teiId: string }) => teiId,
        params: ({ programId }: { programId?: string }) => ({
            program: programId,
            fields: 'attributes[attribute,displayName,value]',
        }),
    },
}

const Plugin: FC<EnrollmentPluginProps> = ({
    teiId,
    programId,
    ownerOrgUnitId,
    orgUnitId,
    navigate,
}) => {
    // orgUnitId is deprecated (the top bar org unit); it is only a
    // fallback for Capture before 107.10.1, which has no ownerOrgUnitId
    const workingListOrgUnitId = ownerOrgUnitId ?? orgUnitId
    const { loading, error, data } = useDataQuery<QueryResult>(query, {
        variables: { teiId, programId },
    })

    if (loading) {
        return <CircularLoader small />
    }

    if (error) {
        return (
            <NoticeBox error title={i18n.t('Could not load tracked entity')}>
                {error.message}
            </NoticeBox>
        )
    }

    const attributes = data?.trackedEntity.attributes ?? []

    return (
        <div>
            <h3>{i18n.t('Profile summary')}</h3>
            <Table>
                <TableBody>
                    {attributes.map(({ attribute, displayName, value }) => (
                        <TableRow key={attribute}>
                            <TableCell>{displayName}</TableCell>
                            <TableCell>{value}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            {programId && (
                <Button
                    small
                    secondary
                    onClick={() =>
                        navigate(
                            workingListOrgUnitId
                                ? `/?programId=${programId}&orgUnitId=${workingListOrgUnitId}`
                                : `/?programId=${programId}`
                        )
                    }
                >
                    {i18n.t('Back to working list')}
                </Button>
            )}
        </div>
    )
}

export default Plugin
