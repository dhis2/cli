/**
 * Local development harness - NOT loaded by Capture.
 *
 * Enrollment plugins only receive ids, so the harness looks up the first
 * tracked entity the current user can access in MOCK_PROGRAM_ID and passes its
 * ids to Plugin.tsx. Run against a real instance:
 *   pnpm start --proxy https://YOUR_DHIS2_INSTANCE_URL
 * and change MOCK_PROGRAM_ID to a tracker program that exists there.
 */
import { useDataQuery } from '@dhis2/app-runtime'
import { CircularLoader, NoticeBox } from '@dhis2/ui'
import React, { FC, useState } from 'react'
import classes from './App.module.css'
import Plugin from './Plugin'

// Sierra Leone demo database: "Child Programme"
const MOCK_PROGRAM_ID = 'IpHINAT79UW'

type TrackedEntity = {
    trackedEntity: string
    orgUnit: string
    programOwners?: { orgUnit: string; program: string }[]
    enrollments?: { enrollment: string; program: string }[]
}

type QueryResult = {
    trackedEntities: {
        // `trackedEntities` on 41+, `instances` on 40
        trackedEntities?: TrackedEntity[]
        instances?: TrackedEntity[]
    }
}

const query = {
    trackedEntities: {
        resource: 'tracker/trackedEntities',
        params: {
            program: MOCK_PROGRAM_ID,
            // DHIS2 41+. On 40.x use `ouMode: 'ACCESSIBLE'` instead.
            orgUnitMode: 'ACCESSIBLE',
            pageSize: 1,
            fields: 'trackedEntity,orgUnit,programOwners[orgUnit,program],enrollments[enrollment,program]',
        },
    },
}

const App: FC = () => {
    const { loading, error, data } = useDataQuery<QueryResult>(query)
    const [log, setLog] = useState<string[]>([])

    if (loading) {
        return <CircularLoader />
    }

    const list =
        data?.trackedEntities.trackedEntities ??
        data?.trackedEntities.instances ??
        []
    const te = list[0]
    const enrollment = te?.enrollments?.find(
        (e) => e.program === MOCK_PROGRAM_ID
    )

    if (error || !te || !enrollment) {
        return (
            <NoticeBox warning title="No tracked entity found for the harness">
                {error?.message ??
                    `Change MOCK_PROGRAM_ID in src/App.tsx to a tracker program on your instance.`}
            </NoticeBox>
        )
    }

    // Capture passes the program owner, not the registering org unit
    const ownerOrgUnitId =
        te.programOwners?.find((o) => o.program === MOCK_PROGRAM_ID)?.orgUnit ??
        te.orgUnit

    const navigate = (path: string) => {
        console.log('navigate', path)
        setLog((prev) => [...prev, `navigate("${path}")`])
    }

    return (
        <div className={classes.harness}>
            <h2>Enrollment plugin harness</h2>
            <div className={classes.pluginFrame}>
                <Plugin
                    enrollmentId={enrollment.enrollment}
                    teiId={te.trackedEntity}
                    ownerOrgUnitId={ownerOrgUnitId}
                    programId={MOCK_PROGRAM_ID}
                    navigate={navigate}
                />
            </div>
            <div className={classes.log}>
                {log.join('\n') || 'No calls yet'}
            </div>
        </div>
    )
}

export default App
