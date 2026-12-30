import numpy as np
import requests
from fastapi import HTTPException, status
from numpy.typing import NDArray

OLLAMA = "http://localhost:11434"
EMBED_MODEL = "nomic-embed-text"
CHAT_MODEL = "qwen3:4b-instruct"

OLLAMA_EMBED_TIMEOUT_SECONDS = 60.0
OLLAMA_CHAT_TIMEOUT_SECONDS = 120.0


def _embed(texts: str | list[str]) -> NDArray[np.floating]:
    """Embed one or more texts with the configured Ollama embedding model."""
    try:
        response = requests.post(
            f"{OLLAMA}/api/embed",
            json={"model": EMBED_MODEL, "input": texts},
            timeout=OLLAMA_EMBED_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except requests.RequestException as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"status": False, "message": f"Ollama embed failed: {error}"},
        ) from error
    return np.array(response.json()["embeddings"])


def _ask_llm(prompt: str) -> str:
    """Send a prompt to the configured Ollama chat model and return the reply text."""
    try:
        response = requests.post(
            f"{OLLAMA}/api/chat",
            json={
                "model": CHAT_MODEL,
                "stream": False,
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=OLLAMA_CHAT_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except requests.RequestException as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"status": False, "message": f"Ollama chat failed: {error}"},
        ) from error
    return response.json()["message"]["content"]
