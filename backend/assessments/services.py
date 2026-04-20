from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Any

from google import genai


GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash")


@dataclass(slots=True)
class GeminiEvaluationInput:
    problem_statement: str
    language: str
    rubric: dict[str, Any]
    code_submission: str


class GeminiEvaluationService:
    """Builds the strict prompt and evaluates candidate code asynchronously with Gemini."""

    def __init__(self, api_key: str | None = None, model: str | None = None) -> None:
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY")
        self.model = model or GEMINI_MODEL
        self.client = genai.Client(api_key=self.api_key)

    def build_prompt(self, payload: GeminiEvaluationInput) -> str:
        return (
            "You are an expert technical interviewer evaluating code. Focus strictly on algorithmic logic and problem-solving. "
            "Treat minor syntax issues (typos, missing brackets) as non-critical.\n\n"
            f"Problem: {payload.problem_statement}\n"
            f"Language: {payload.language}\n"
            f"Evaluation Rubric: {json.dumps(payload.rubric, ensure_ascii=False)}\n"
            f"Candidate Code: {payload.code_submission}\n\n"
            "You MUST return valid JSON matching this schema:\n"
            '{ "logic_score": 0-100, "syntax_score": 0-100, "issues": [{"type": "syntax/logic", "severity": "low/high", "description": "..."}], "approach_summary": "One sentence summary", "narrative": "Detailed paragraph feedback" }\n\n'
            "Return JSON only. Do not wrap it in markdown fences or extra commentary."
        )

    async def evaluate(self, payload: GeminiEvaluationInput) -> dict[str, Any]:
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is not configured.")

        prompt = self.build_prompt(payload)
        response = await self.client.aio.models.generate_content(
            model=self.model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )

        text = getattr(response, "text", None)
        if not text:
            return {"raw_response": None}

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            return {"raw_response": text}