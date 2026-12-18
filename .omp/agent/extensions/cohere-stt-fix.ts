import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

// Cohere rejects multipart bodies where the file part precedes the text fields; omp appends `file` first.
// shortcut: global fetch patch scoped to Cohere's transcription URL, delete once omp orders fields itself.
const COHERE_STT = "https://api.cohere.com/v2/audio/transcriptions";

// Cohere picks the decoder from the filename extension; omp falls back to a bare "audio".
function withExtension(file: File): string {
	if (/\.[a-z0-9]+$/i.test(file.name)) return file.name;
	const sub = file.type.split(";")[0].split("/")[1]?.replace(/^(x-)?(wave|vnd\.wave)$/, "wav").replace(/^mpeg$/, "mp3");
	return sub ? `${file.name || "audio"}.${sub}` : file.name;
}

export function reorderFormData(body: FormData): FormData {
	const out = new FormData();
	const files: [string, File][] = [];
	for (const [key, value] of body) {
		if (typeof value === "string") out.append(key, value);
		else files.push([key, value]);
	}
	for (const [key, file] of files) out.append(key, file, withExtension(file));
	return out;
}

const originalFetch = globalThis.fetch;
if (!("__cohereSttFix" in originalFetch)) {
	const patched = ((input: RequestInfo | URL, init?: RequestInit) => {
		const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
		if (url.startsWith(COHERE_STT) && init?.body instanceof FormData) {
			init = { ...init, body: reorderFormData(init.body) };
		}
		return originalFetch(input, init);
	}) as typeof fetch;
	Object.assign(patched, originalFetch, { __cohereSttFix: true });
	globalThis.fetch = patched;
}

export default function (_pi: ExtensionAPI) {}
