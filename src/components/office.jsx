import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

const OFFICES_URL = 'http://localhost:8081/api/offices'

function getErrorMessage(error) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data

        if (typeof responseData === 'string') {
            return responseData
        }

        if (typeof responseData?.message === 'string') {
            return responseData.message
        }

        return error.message
    }

    return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function Office() {
    const [offices, setOffices] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [deletingOfficeNumber, setDeletingOfficeNumber] = useState(null)

    useEffect(() => {
        let isMounted = true

        async function loadOffices() {
            try {
                const response = await axios.get(`${OFFICES_URL}/all`)

                if (!Array.isArray(response.data)) {
                    throw new Error('The offices endpoint did not return a list.')
                }

                if (isMounted) {
                    setOffices(response.data)
                }
            } catch (error) {
                if (isMounted) {
                    setErrorMessage(`Could not load offices: ${getErrorMessage(error)}`)
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        loadOffices()

        return () => {
            isMounted = false
        }
    }, [])

    const filteredOffices = useMemo(() => {
        const query = search.trim().toLowerCase()

        if (!query) {
            return offices
        }

        return offices.filter(office =>
            String(office.name ?? '').toLowerCase().includes(query)
            || String(office.officeNumber ?? '').toLowerCase().includes(query)
        )
    }, [offices, search])

    async function deleteOffice(officeNumber) {
        if (!window.confirm(`Delete office ${officeNumber}?`)) {
            return
        }

        setDeletingOfficeNumber(officeNumber)
        setErrorMessage('')

        try {
            await axios.delete(`${OFFICES_URL}/${officeNumber}`)
            setOffices(currentOffices =>
                currentOffices.filter(office => office.officeNumber !== officeNumber)
            )
        } catch (error) {
            setErrorMessage(`Could not delete office ${officeNumber}: ${getErrorMessage(error)}`)
        } finally {
            setDeletingOfficeNumber(null)
        }
    }

    return (
        <main className="office-page">
            <header className="office-page__header">
                <p className="office-page__eyebrow">Library management</p>
                <h1>Available offices</h1>
                <p>Search office records by name or office number.</p>
            </header>

            <label className="office-search">
                <span>Search offices</span>
                <input
                    type="search"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Enter an office name or number"
                />
            </label>

            {errorMessage && (
                <p className="office-message office-message--error" role="alert">
                    {errorMessage}
                </p>
            )}

            <div className="office-table-wrap">
                <table className="office-table">
                    <thead>
                        <tr>
                            <th scope="col">Office number</th>
                            <th scope="col">Office name</th>
                            <th scope="col">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td className="office-table__empty" colSpan="3">Loading offices…</td>
                            </tr>
                        ) : filteredOffices.length > 0 ? (
                            filteredOffices.map(office => (
                                <tr key={office.id}>
                                    <td>{office.officeNumber}</td>
                                    <td>{office.name}</td>
                                    <td>
                                        <div className="office-actions">
                                            <button
                                                className="office-button office-button--delete"
                                                type="button"
                                                onClick={() => deleteOffice(office.officeNumber)}
                                                disabled={office.officeNumber === 0 || deletingOfficeNumber === office.officeNumber}
                                            >
                                                {deletingOfficeNumber === office.officeNumber ? 'Deleting…' : 'Delete'}
                                            </button>
                                            <button
                                                className="office-button office-button--update"
                                                type="button"
                                                disabled
                                                title="Update will be implemented in the next class."
                                            >
                                                Update
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td className="office-table__empty" colSpan="3">
                                    {offices.length === 0
                                        ? 'No offices are available.'
                                        : 'No offices match your search.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    )
}

export default Office