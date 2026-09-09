// Zero-dependency, low-cardinality User-Agent parser for logs.
// Returns sanitized { browser, os, device } — no versions, no raw strings.
export const parseUserAgent = (ua) => {
    if (!ua || typeof ua !== "string") return undefined;

    const s = ua.toLowerCase();

    // Bots / curl / health probes
    if (
        s.includes("bot") ||
        s.includes("crawl") ||
        s.includes("spider") ||
        s.includes("curl") ||
        s.includes("postman") ||
        s.includes("uptime") ||
        s.includes("health")
    ) {
        return { browser: "Other", os: "Other", device: "bot" };
    }

    let browser = "Other";
    if (s.includes("edg/") || s.includes("edge")) browser = "Edge";
    else if (s.includes("opr/") || s.includes("opera")) browser = "Opera";
    else if (s.includes("chrome/") || s.includes("crios/")) browser = "Chrome";
    else if (s.includes("firefox/") || s.includes("fxios/")) browser = "Firefox";
    else if (s.includes("safari/") && !s.includes("chrome")) browser = "Safari";

    let os = "Other";
    if (s.includes("windows")) os = "Windows";
    else if (s.includes("android")) os = "Android";
    else if (s.includes("iphone") || s.includes("ipad") || s.includes("ios")) os = "iOS";
    else if (s.includes("mac os") || s.includes("macintosh")) os = "macOS";
    else if (s.includes("linux")) os = "Linux";

    let device = "desktop";
    if (s.includes("mobile") || s.includes("iphone") || s.includes("android")) device = "mobile";
    else if (s.includes("tablet") || s.includes("ipad")) device = "tablet";

    // Omit fully-unknown clients to keep logs quiet.
    if (browser === "Other" && os === "Other") return undefined;

    return { browser, os, device };
};
