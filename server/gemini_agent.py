#!/usr/bin/env python3
"""
Simple Gemini helper script that reads a JSON object from stdin:
  { "content": "user message", "old_context": "...", "personality": "...", "trait": "..." }

It attempts to call the google.generativeai client if available and GEMINI_API_KEY is set in the environment.
If the SDK or API key is missing, it returns a safe fallback JSON response.

Output (stdout) is a single JSON object:
  { "message": "...", "provenance": "..." }

This file is intended to be executed by the server (Node) as a subprocess so the API key stays server-side.
"""
from typing import Optional
import os
import sys
import json
from pathlib import Path

# Load environment variables from .env if python-dotenv is installed.
try:
    import dotenv
    repo_root = Path(__file__).resolve().parents[1]
    dotenv_path = repo_root / ".env"
    dotenv.load_dotenv(dotenv_path=str(dotenv_path))
except Exception:
    pass

try:
    import google.generativeai as genai
except Exception:
    genai = None

# Configure the SDK if available and API key is present
_api_key = os.environ.get("GEMINI_API_KEY")
if genai is not None and _api_key:
    try:
        if hasattr(genai, "configure"):
            genai.configure(api_key=_api_key)
    except Exception:
        # continue without raising; the generate call will catch issues
        pass


def build_prompt(content: str, old_context: str = "", personality: Optional[str] = None, trait: Optional[str] = None) -> str:
    template = (
        "System: You are a calm, empathetic mental-health assistant dedicated to helping the user.\n"
        "Use non-judgmental language, encourage small actionable steps, and signpost resources when appropriate.\n\n"
        "Context: {context}\n\n"
        "User Personality: {personality} | Trait: {trait}\n\n"
        "User: {user_input}\n\n"
        "Assistant:"
    )
    context = old_context.strip() if old_context else ""
    return template.format(
        context=context,
        personality=(personality or "<personality_placeholder>"),
        trait=(trait or "<trait_placeholder>"),
        user_input=content,
    )


def generate_with_gemini(prompt: str, model: str = "gemini-2.5-flash") -> str:
    if genai is None:
        raise RuntimeError("google.generativeai SDK not available")
    # Use the official python SDK pattern (GenerativeModel)
    try:
        model_obj = genai.GenerativeModel(model_name=model)
        response = model_obj.generate_content(prompt)
        text = getattr(response, "text", None)
        if text:
            return text
        # Some responses may include candidates
        try:
            return response["candidates"][0]["content"]
        except Exception:
            return str(response)
    except Exception:
        # Bubble up to caller for fallback handling
        raise


def main():
    try:
        raw = sys.stdin.read()
        data = json.loads(raw) if raw else {}
        content = data.get("content", "")
        old_context = data.get("old_context", "")
        personality = data.get("personality")
        trait = data.get("trait")

        prompt = build_prompt(content, old_context, personality, trait)

        api_key = os.environ.get("GEMINI_API_KEY")
        if genai is not None and api_key:
            # Let the SDK pick up the env var; do not print or log the key.
            try:
                assistant_text = generate_with_gemini(prompt)
                output = {"message": assistant_text, "provenance": "gemini"}
                print(json.dumps(output))
                return
            except Exception as e:
                # Fall through to safe fallback
                fallback = {"message": "(Temporary fallback) I can help with small steps: try a 5-minute breathing exercise. Would you like instructions?", "provenance": "fallback: gemini call failed"}
                print(json.dumps(fallback))
                return

        # SDK not available or API key missing: return a friendly fallback
        fallback = {
            "message": "I can't reach the external assistant right now. In the meantime, try a grounding exercise: name 5 things you can see, 4 you can touch, 3 you can hear. Would you like a guided version?",
            "provenance": "local-fallback",
        }
        print(json.dumps(fallback))
    except Exception as e:
        # Always return valid JSON
        safe = {"message": "An error occurred while generating a response.", "provenance": "error"}
        print(json.dumps(safe))


if __name__ == "__main__":
    main()
