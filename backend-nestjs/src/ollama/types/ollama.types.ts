export type OllamaEmbedResponse = {
    embeddings: number[][];
};

export type OllamaChatResponse = {
    message: {
        content: string;
    };
};

export type PostOllamaTypes = {
    path: string;
    body: Record<string, unknown>;
    timeoutMs: number;
    action: string;
};
