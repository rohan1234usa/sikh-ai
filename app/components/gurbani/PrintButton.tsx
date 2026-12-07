'use client';

import { PrinterIcon } from '@heroicons/react/24/outline';
import { useReaderCopy } from './ReaderCopy';
import { READER_TOOL } from './tools';

// Prints the page as it's set to show (the Display panel's choices), on
// paper's colours and without the site around it: the print rules in
// app/globals.css. The source's credit (SourceNote) prints with it.
export default function PrintButton() {
    const t = useReaderCopy().tools;
    return (
        <button type="button" onClick={() => window.print()} className={READER_TOOL}>
            <PrinterIcon className="w-4 h-4" aria-hidden="true" />
            {t.print}
        </button>
    );
}
