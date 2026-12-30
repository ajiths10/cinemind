import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateOllamaDto } from './dto/create-ollama.dto';
import { UpdateOllamaDto } from './dto/update-ollama.dto';
import { OllamaChatResponse, OllamaEmbedResponse, PostOllamaTypes } from './types/ollama.types';

const OLLAMA_EMBED_TIMEOUT_MS = 60_000;
const OLLAMA_CHAT_TIMEOUT_MS = 120_000;

@Injectable()
export class OllamaService {
    OLLAMA_BASE_URL: string;
    OLLAMA_CHAT_MODEL: string;
    OLLAMA_EMBED_MODEL: string;

    constructor(
        // Config Imports
        private readonly configService: ConfigService,
    ) {
        this.OLLAMA_BASE_URL = this.configService.get<string>('OLLAMA_BASE_URL');
        this.OLLAMA_CHAT_MODEL = this.configService.get<string>('OLLAMA_CHAT_MODEL');
        this.OLLAMA_EMBED_MODEL = this.configService.get<string>('OLLAMA_EMBED_MODEL');
    }

    create(body: CreateOllamaDto) {
        return 'This action adds a new ollama';
    }

    findAll() {
        return `This action returns all ollama`;
    }

    findOne(id: number) {
        return `This action returns a #${id} ollama`;
    }

    update(id: number, body: UpdateOllamaDto) {
        return `This action updates a #${id} ollama`;
    }

    remove(id: number) {
        return `This action removes a #${id} ollama`;
    }

    // << ================================================= Internal functions ===================================================== >>>
    // For internal functions... prefix them with _
    // << ==================================================== Ollama Helpers ====================================================== >>>

    /**
     * Embeds one or more texts with the configured Ollama embedding model.
     * Calls `POST /api/embed` and returns one vector per input text.
     * @param {string | string[]} texts - A single string or a list of strings to embed.
     * @returns {Promise<number[][]>} A promise that resolves with the embedding vectors.
     * @throws {ServiceUnavailableException} If Ollama is unreachable or returns a non-OK status.
     */
    async _embed(texts: string | string[]): Promise<number[][]> {
        const data = await this._postOllama<OllamaEmbedResponse>({
            path: '/api/embed',
            body: {
                model: this.OLLAMA_EMBED_MODEL,
                input: texts,
            },
            timeoutMs: OLLAMA_EMBED_TIMEOUT_MS,
            action: 'embed',
        });
        return data.embeddings;
    }

    /**
     * Sends a prompt to the configured Ollama chat model and returns the reply text.
     * Calls `POST /api/chat` with streaming disabled.
     * @param {string} prompt - The user prompt to send to the chat model.
     * @returns {Promise<string>} A promise that resolves with the assistant reply.
     * @throws {ServiceUnavailableException} If Ollama is unreachable or returns a non-OK status.
     */
    async _askLlm(prompt: string): Promise<string> {
        const data = await this._postOllama<OllamaChatResponse>({
            path: '/api/chat',
            body: {
                model: this.OLLAMA_CHAT_MODEL,
                stream: false,
                messages: [{ role: 'user', content: prompt }],
            },
            timeoutMs: OLLAMA_CHAT_TIMEOUT_MS,
            action: 'chat',
        });
        return data.message.content;
    }

    /**
     * Posts a JSON body to Ollama and parses the response.
     * @param {PostOllamaTypes} params - The parameters for the Ollama request.
     * @param {string} params.path - The Ollama API path, such as `/api/embed`.
     * @param {Record<string, unknown>} params.body - The JSON payload.
     * @param {number} params.timeoutMs - Abort timeout in milliseconds.
     * @param {string} params.action - Short action name used in error messages.
     * @returns {Promise<T>} A promise that resolves with the parsed JSON body.
     * @throws {ServiceUnavailableException} If the request fails or Ollama returns a non-OK status.
     */
    async _postOllama<T>(params: PostOllamaTypes): Promise<T> {
        const { path, body, timeoutMs, action } = params;
        let response: Response;
        try {
            response = await fetch(`${this.OLLAMA_BASE_URL}${path}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(timeoutMs),
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : 'unknown error';
            throw new ServiceUnavailableException(`Ollama ${action} failed: ${reason}`);
        }

        if (!response.ok) {
            const details = await response.text();
            throw new ServiceUnavailableException(`Ollama ${action} failed: ${response.status} ${response.statusText}${details ? ` ${details}` : ''}`);
        }

        return (await response.json()) as T;
    }
}
