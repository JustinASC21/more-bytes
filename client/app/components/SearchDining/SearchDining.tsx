import { useEffect, useState } from 'react';
import Search from '../Search/Search';
import Display from '../Display/Display';

export default function SearchDining() {
    const [input, setInput] = useState("")

    const [results, setResult] = useState("")

    return (
        <div>
            <Search all = {false} input = {input} setInput = {setInput} setResult = {setResult}/>
            <Display text = {results} />
        </div>
        
    )
}