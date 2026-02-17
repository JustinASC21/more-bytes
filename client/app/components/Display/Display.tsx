import { useEffect, useState } from 'react';

interface DisplayProps {
    text: string
}

export default function Display(prop : DisplayProps ) {
    return (
        <div className="rounded-2xl bg-[#DAD7CD] text-black p-8 shadow-xl">
                <pre>{prop.text}</pre>
        </div>
    )
}
