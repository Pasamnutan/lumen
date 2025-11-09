try:
    from google import genai
    print("GENAI_OK")
except Exception as e:
    print("GENAI_ERR", e)