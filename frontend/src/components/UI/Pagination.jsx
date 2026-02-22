import React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'

const Pagination = ({ page, setPage, hasNext, hasPrevious, totalPages }) => {
    return (
        <div className="flex justify-center items-center gap-4">
            <button onClick={() => setPage(page - 1)} disabled={!hasPrevious}
                className="p-1 hover:bg-blue-600 transition-colors bg-blue-500 text-white rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-500"
            >
                <ChevronLeftIcon className="size-4" />
            </button>

            <span>{page}</span>

            <button onClick={() => setPage(page + 1)} disabled={!hasNext}
                className="p-1 hover:bg-blue-600 transition-colors bg-blue-500 text-white rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-500"
            >
                <ChevronRightIcon className="size-4" />
            </button>
        </div>
    )
}



export default Pagination