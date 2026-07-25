const LANGUAGE_IDS = {
    javascript: 63,
    python: 71,
    java: 62,
};

export async function executeCode(language, code) {
    const response = await fetch(
        "https://ce.judge0.com/submissions?wait=true",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                source_code: code,
                language_id: LANGUAGE_IDS[language],
                stdin: "",
            }),
        }
    );

    const data = await response.json();

    return {
        success: data.status.id === 3,
        output: data.stdout || data.stderr || data.compile_output,
        error: data.status.id === 3 ? null : data.status.description,
    };
}