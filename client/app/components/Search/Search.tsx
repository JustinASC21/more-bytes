import { Dispatch, SetStateAction, useEffect, useState } from 'react';

interface SearchProps {
    all: boolean;
    input: string;
    setInput: Dispatch<SetStateAction<string>>;
    setResult: Dispatch<SetStateAction<string>>;
}

export default function Search(props: SearchProps) {

    async function searchDining() {
        console.log('searchDining')
        
        // only allow input on non empty

        let apiEndpoint = `/api/getAllDining`;

        if (!props.all) {
            apiEndpoint = `/api/getDining?dineName=${encodeURIComponent(props.input)}`
            if (props.input == '') return;
        }

        const response = await fetch(apiEndpoint);
        const data = await response.json();

        if (data.status == 'ok') {
            console.log(data.rows);
            let result = ""

            for (let row of data.rows) {
                result += `${row.name} ${row.street}\n`
            }

            props.setResult(result);
            return;
        }
        else if (data.status == 'not_found') {
            props.setResult('No results found.')
        }
        
        props.setResult("Server Error")
        console.error("Failure to fetch dining: ", data.message);
        return;

    }

    return (
    <div className="flex items-center justify-center p-5">
    <div className="rounded-lg bg-[#DAD7CD] p-5">
        <div className="flex">
        <div className="flex w-10 items-center justify-center rounded-tl-lg rounded-bl-lg border-r border-gray-200 bg-white p-5">
            <svg viewBox="0 0 20 20" aria-hidden="true" className="pointer-events-none absolute w-5 fill-gray-500 transition">
            <path d="M16.72 17.78a.75.75 0 1 0 1.06-1.06l-1.06 1.06ZM9 14.5A5.5 5.5 0 0 1 3.5 9H2a7 7 0 0 0 7 7v-1.5ZM3.5 9A5.5 5.5 0 0 1 9 3.5V2a7 7 0 0 0-7 7h1.5ZM9 3.5A5.5 5.5 0 0 1 14.5 9H16a7 7 0 0 0-7-7v1.5Zm3.89 10.45 3.83 3.83 1.06-1.06-3.83-3.83-1.06 1.06ZM14.5 9a5.48 5.48 0 0 1-1.61 3.89l1.06 1.06A6.98 6.98 0 0 0 16 9h-1.5Zm-1.61 3.89A5.48 5.48 0 0 1 9 14.5V16a6.98 6.98 0 0 0 4.95-2.05l-1.06-1.06Z"></path>
            </svg>
        </div>
        {!props.all ? <input value={props.input} type="text" onChange={(e) => props.setInput(e.target.value)} className="w-full max-w-[160px] bg-white pl-2 text-base text-black font-semibold outline-0" placeholder="" id=""/> : <div></div>}
        <input type="button" onClick={async (e) => await searchDining()} value={!props.all ? "Search" : "Fetch All"} className="bg-[#588157] p-2 rounded-tr-lg rounded-br-lg text-white font-semibold hover:bg-[#769F75] transition-colors"/>
        </div>
    </div>
    </div>
    )
}