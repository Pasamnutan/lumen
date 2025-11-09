# Gemini integration setup

This project includes a small Python helper `server/gemini_agent.py` which the server will invoke to generate assistant responses using Google Gemini.

Important security note
- Never commit or hard-code your Gemini API key into the repository.
- Do not paste it into public chats. Treat it like any secret.

Local setup (Windows - cmd.exe)

1. Install the Python SDK if you plan to call the real Gemini API from the helper (optional):

   pip install google-generativeai

2. Create a `.env` file in the project root and add your API key there. Do NOT commit `.env` to the repository.

   - Copy the example file and paste your real API key (rotate the key you posted earlier; treat it as compromised):

     - On Windows (cmd.exe):

       copy .env.example .env

     - Edit `.env` with a text editor and replace the placeholder with your real key:

       GEMINI_API_KEY=ya29aREPLACE_WITH_YOUR_KEY

     - Or create it directly with PowerShell or cmd (be careful with quoting):

       setx GEMINI_API_KEY "YOUR_REAL_GEMINI_KEY"

   The server now reads `GEMINI_API_KEY` from the environment (or from `.env` when running locally because `dotenv` is loaded).

3. Start the app (from repository root) so the server can invoke the helper:

   npm run dev

What the code does
- The Node server calls `server/gemini_agent.py` as a subprocess and passes the user's message on stdin. This keeps the API key on the server.
- If the Python helper or SDK is not available, the helper returns a safe fallback message and the server will store that response.

Troubleshooting
- If you don't want to use the Python helper, remove or comment out the `callPythonGemini` use in `server/routes.ts` and the code falls back to a local rule-based generator.
- If you see permission/encoding errors on Windows, ensure you have Python in PATH and you're using a UTF-8 capable terminal.

Security reminder
- Rotate your key if it was exposed publicly. The key you pasted in a chat should be considered compromised.
