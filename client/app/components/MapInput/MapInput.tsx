'use client'

import { useState } from "react";
import PlaceSearch from "../PlaceSearch/PlaceSearch";
import Display from "../Display/Display";
import MapFrame from "../MapFrame/MapFrame";

export default function MapInput() {
    const [place, setPlace] = useState<any>(null);
    const [postMessage, setPostMessage] = useState<any>(null);

    async function postDining() {
        console.log(place);
        const response = await fetch(`/api/postDining`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(place),
        });
        const data = await response.json();
        
        if (data.status == 'conflict') {
            setPostMessage("Unable to upload Dining Area, already exists!");
            return;
        }
        else if (data.status == 'error') {
            setPostMessage(`Server Error, Unable to complete query: ${data.message}`);
            return;
        }
        else if (data.status == 'ok') {
            setPostMessage("Successfully uploaded Dining Area to DB");
            return;
        }
        return; 
    }

    return (
        <div className="mx-auto max-w space-y-4 p-6">
        
         <MapFrame 
            mode = "place"
            query = {place ? `${place?.name}, ${place?.street}, ${place?.state}` : "Stevens Institute of Technology, NJ" }
            zoom = {15}
          />

        <PlaceSearch onSelect={setPlace} />

        {place && (
            <div className="rounded-xl bg-white text-black p-4 shadow">
                <pre className="text-sm">{JSON.stringify(place, null, 2)}</pre>
                <input type="button" value = "Upload Dining Area" onClick={async (e) => await postDining()} className="bg-[#588157] p-2 rounded-lg text-white font-semibold hover:bg-[#769F75] transition-colors"/>
                {postMessage && (
                    <Display text = {postMessage} />
                )}
            </div>
        )}
        </div>

    );
}