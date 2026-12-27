"use client";

import dynamic from "next/dynamic";

// Loads the animation library only when the 404 page is actually shown.
export default dynamic(() => import("./CrowdCanvas"), { ssr: false });
