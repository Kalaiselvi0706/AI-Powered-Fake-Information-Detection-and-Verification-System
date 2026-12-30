
import base64
import binascii
import os
import time
import random
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

from google import genai
from google.genai import types
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from database import get_db_connection
import json

load_dotenv(dotenv_path=Path(__file__).resolve().with_name(".env"))

app = Flask(__name__)
CORS(app)
GEMINI_MODEL = "gemini-3.5-flash-lite"
def generate_with_retry(client, parts, system_prompt):
    for attempt in range(3):
        try:
            return client.models.generate_content(
                model=GEMINI_MODEL,
                contents=parts,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                ),
            )
        except Exception as error:
            error_message = str(error).lower()

            temporary_error = (
                "503" in error_message
                or "unavailable" in error_message
                or "429" in error_message
                or "resource_exhausted" in error_message
            )

            if not temporary_error or attempt == 2:
                raise

            time.sleep((2 ** attempt) + random.uniform(0, 1))

DEMO_SAMPLES = {
    "water boils at 100 degrees celsius at standard atmospheric pressure": {
        "claim": "Water boils at 100 degrees Celsius at standard atmospheric pressure.",
        "status": "verified",
        "confidence": 95,
        "statusSubtitle": "Illustrative demo result: this claim is broadly established under standard atmospheric pressure.",
        "shortSummary": "Illustrative demo: water boils at 100 degrees Celsius at standard atmospheric pressure.",
        "aiAnalysis": "DEMO SAMPLE - Not Live AI Verification. This illustrative result is predefined for college demonstration only. It is not a live Gemini verification and does not contain live source evidence.",
    },
    "the earth is flat": {
        "claim": "The Earth is flat.",
        "status": "fake",
        "confidence": 96,
        "statusSubtitle": "Illustrative demo result: this claim conflicts with well-established scientific evidence.",
        "shortSummary": "Illustrative demo: the flat-Earth claim is not supported.",
        "aiAnalysis": "DEMO SAMPLE - Not Live AI Verification. This illustrative result is predefined for college demonstration only. It is not a live Gemini verification and does not contain live source evidence.",
    },
    "india won the 2023 cricket world cup": {
        "claim": "India won the 2023 Cricket World Cup.",
        "status": "unverified",
        "confidence": 55,
        "statusSubtitle": "Illustrative demo result: this sample is intentionally shown as unverified.",
        "shortSummary": "Illustrative demo: the sample claim is intentionally unverified.",
        "aiAnalysis": "DEMO SAMPLE - Not Live AI Verification. This illustrative result is predefined for college demonstration only. It is not a live Gemini verification and does not contain live source evidence.",
    },
    "a new medicine cures all cancers": {
        "claim": "A new medicine cures all cancers.",
        "status": "unverified",
        "confidence": 52,
        "statusSubtitle": "Illustrative demo result: this broad medical claim lacks sufficient verified evidence.",
        "shortSummary": "Illustrative demo: the broad cancer-cure claim is intentionally unverified.",
        "aiAnalysis": "DEMO SAMPLE - Not Live AI Verification. This illustrative result is predefined for college demonstration only. It is not a live Gemini verification and does not contain live source evidence.",
    },
}


def parse_json_response(text):
    candidate = text.strip()
    fenced_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", candidate, re.IGNORECASE)
    if fenced_match:
        candidate = fenced_match.group(1).strip()

    try:
        return json.loads(candidate)
    except json.JSONDecodeError:
        start = candidate.find("{")
        end = candidate.rfind("}")
        if start != -1 and end > start:
            try:
                return json.loads(candidate[start:end + 1])
            except json.JSONDecodeError:
                return None
        return None


def normalize_status(raw):
    value = str(raw or "").lower()
    if "verified" in value and "unverified" not in value:
        return "verified"
    if "fake" in value or "false" in value or "misleading" in value:
        return "fake"
    return "unverified"


def normalize_claim(claim):
    return re.sub(r"[^a-z0-9]+", " ", str(claim or "").lower()).strip()


def get_demo_sample(claim):
    return DEMO_SAMPLES.get(normalize_claim(claim))


def clamp_confidence(raw, status):
    try:
        confidence = float(raw)
    except (TypeError, ValueError):
        confidence = 88 if status == "verified" else 85 if status == "fake" else 48
    return max(5, min(99, round(confidence)))


def normalize_url(url):
    try:
        parsed = urlsplit(url)
    except (TypeError, ValueError):
        return None
    if parsed.scheme.lower() not in ("http", "https") or not parsed.netloc:
        return None
    normalized = f"{parsed.scheme.lower()}://{parsed.netloc.lower()}{parsed.path.rstrip('/')}"
    return normalized or None


def parse_evidence_list(raw_list, grounded_sources):
    if not isinstance(raw_list, list):
        return []

    grounded_by_url = {
        normalize_url(source["url"]): source
        for source in grounded_sources
        if normalize_url(source["url"])
    }
    evidence = []
    seen_urls = set()
    for item in raw_list:
        if not isinstance(item, dict):
            continue
        url = str(item.get("url") or "").strip()
        summary = str(item.get("summary") or "").strip()
        normalized_url = normalize_url(url)
        source = grounded_by_url.get(normalized_url)
        if not source or not summary or normalized_url in seen_urls:
            continue
        evidence.append({
            "sourceName": source["sourceName"],
            "url": source["url"],
            "summary": summary,
        })
        seen_urls.add(normalized_url)
    return evidence


def parse_data_url(data_url):
    if not isinstance(data_url, str):
        return None
    match = re.match(r"^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$", data_url)
    if not match:
        return None
    try:
        return match.group(1), base64.b64decode(match.group(2))
    except (ValueError, binascii.Error):
        return None


def get_grounded_sources(response):
    grounded_sources = []
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return grounded_sources

    metadata = getattr(candidates[0], "grounding_metadata", None)
    chunks = getattr(metadata, "grounding_chunks", None) or []
    for chunk in chunks:
        web = getattr(chunk, "web", None)
        uri = getattr(web, "uri", None)
        title = getattr(web, "title", None)
        if not uri or not title:
            continue
        grounded_sources.append({
            "sourceName": title,
            "url": uri,
            "summary": "Referenced via live search grounding during claim cross-check.",
        })
        if len(grounded_sources) == 4:
            break
    return grounded_sources


def get_gemini_error_response(error):
    message = str(error)
    lowered = message.lower()

    if (
        "resource_exhausted" in lowered
        and ("exceeded your current quota" in lowered or "quota" in lowered)
    ):
        return {
            "error": {
                "code": "gemini_quota_exhausted",
                "message": (
                    "Gemini verification quota is currently unavailable. "
                    "Please restore the API quota or billing and try again."
                ),
                "retryable": False,
            }
        }, 429

    if (
        "resource_exhausted" in lowered
        or "rate limit" in lowered
        or "too many requests" in lowered
    ):
        return {
            "error": {
                "code": "gemini_rate_limited",
                "message": (
                    "Gemini is temporarily busy. Please wait a moment and try again."
                ),
                "retryable": True,
            }
        }, 429

    return {
        "error": {
            "code": "gemini_unavailable",
            "message": "Gemini verification is temporarily unavailable. Please try again.",
            "retryable": True,
        }
    }, 502


def build_demo_record(sample, language, image_name):
    return {
        "id": "",
        "claim": sample["claim"],
        "imageName": image_name or None,
        "status": sample["status"],
        "confidence": sample["confidence"],
        "statusSubtitle": sample["statusSubtitle"],
        "shortSummary": sample["shortSummary"],
        "aiAnalysis": sample["aiAnalysis"],
        "supportingEvidence": [],
        "contradictingEvidence": [],
        "sourcesChecked": 0,
        "language": language,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "demoMode": True,
    }


@app.route("/")
def home():
    return jsonify({"message": "TruthLens Backend is Running!"})


@app.route("/api/history", methods=["POST"])
def save_history():
    data = request.json

    conn = get_db_connection()

    cursor = conn.execute("""
        INSERT INTO verification_history (
            input_text, result, explanation, confidence,
            status_subtitle, short_summary,
            supporting_evidence, contradicting_evidence,
            sources_checked, language, image_name, demo_mode
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("claim", data.get("input_text", "")),
        data.get("status", data.get("result", "unverified")),
        data.get("aiAnalysis", data.get("explanation", "")),
        data.get("confidence", 0),
        data.get("statusSubtitle", ""),
        data.get("shortSummary", ""),
        json.dumps(data.get("supportingEvidence", [])),
        json.dumps(data.get("contradictingEvidence", [])),
        data.get("sourcesChecked", 0),
        data.get("language", "English"),
        data.get("imageName"),
        1 if data.get("demoMode") else 0
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "History saved successfully!"})


@app.route("/api/history", methods=["GET"])
def get_history():
    conn = get_db_connection()

    records = conn.execute(
        "SELECT * FROM verification_history ORDER BY id DESC"
    ).fetchall()

    conn.close()

    history = []

    for row in records:
        history.append({
            "id": str(row["id"]),
            "claim": row["input_text"],
            "status": normalize_status(row["result"]),
            "confidence": row["confidence"],
            "statusSubtitle": row["status_subtitle"],
            "shortSummary": row["short_summary"],
            "aiAnalysis": row["explanation"],
            "supportingEvidence": json.loads(row["supporting_evidence"] or "[]"),
            "contradictingEvidence": json.loads(row["contradicting_evidence"] or "[]"),
            "sourcesChecked": row["sources_checked"],
            "language": row["language"],
            "imageName": row["image_name"],
            "demoMode": bool(row["demo_mode"]),
            "createdAt": row["created_at"]
        })

    return jsonify(history)


@app.route("/api/history/<int:record_id>", methods=["DELETE"])
def delete_history(record_id):
    conn = get_db_connection()

    conn.execute(
        "DELETE FROM verification_history WHERE id = ?",
        (record_id,)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "History deleted successfully!"})


def save_verification_record(record):
    conn = get_db_connection()
    try:
        cursor = conn.execute("""
            INSERT INTO verification_history (
                input_text, result, explanation, confidence,
                status_subtitle, short_summary,
                supporting_evidence, contradicting_evidence,
                sources_checked, language, image_name, demo_mode
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            record["claim"],
            record["status"],
            record["aiAnalysis"],
            record["confidence"],
            record["statusSubtitle"],
            record["shortSummary"],
            json.dumps(record["supportingEvidence"]),
            json.dumps(record["contradictingEvidence"]),
            record["sourcesChecked"],
            record["language"],
            record["imageName"],
            1 if record.get("demoMode") else 0,
        ))
        conn.commit()
        record["id"] = str(cursor.lastrowid)
        record["createdAt"] = datetime.now(timezone.utc).isoformat()
    finally:
        conn.close()


@app.route("/api/verify", methods=["POST"])
def analyze_verification():
    data = request.get_json(silent=True) or {}
    clean_claim = str(data.get("claim") or "").strip()
    image_name = data.get("imageName")
    image_data = parse_data_url(data.get("imageDataUrl"))
    language = "Tamil" if data.get("language") == "Tamil" else "English"

    if not clean_claim and not image_data:
        return jsonify({
            "error": "Please enter a claim, article excerpt, or upload a screenshot image to verify."
        }), 400

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return jsonify({
            "error": "GEMINI_API_KEY is not configured."
        }), 503

    system_prompt = f"""You are TruthLens, a rigorous, neutral, evidence-based information verification engine.
Verify the submitted claim or screenshot using your available factual knowledge.
Never invent publisher names, source names, URLs, or evidence.
If reliable evidence or source URLs are unavailable, use status "unverified" and return empty evidence arrays.
Respond ONLY with a single valid JSON object (no markdown commentary outside the JSON) using this exact schema:
{{
  "extractedClaim": "Concise 1-2 sentence statement of the claim being verified.",
  "status": "verified" | "fake" | "unverified",
  "confidence": number between 15 and 99,
  "statusSubtitle": "1 crisp sentence explaining the verdict.",
  "shortSummary": "1 concise sentence for dashboard history lists.",
  "aiAnalysis": "2-4 clear sentences explaining the factual findings.",
  "supportingEvidence": [
    {{"sourceName": "Publisher or Institution Name", "url": "https://...", "summary": "Evidence summary."}}
  ],
  "contradictingEvidence": [
    {{"sourceName": "Publisher or Institution Name", "url": "https://...", "summary": "Evidence summary."}}
  ]
}}
Write extractedClaim, statusSubtitle, shortSummary, aiAnalysis, and evidence summaries in {language}.
Keep JSON keys and status enum in English."""

    parts = []
    if image_data:
        mime_type, image_bytes = image_data
        parts.append(types.Part.from_bytes(data=image_bytes, mime_type=mime_type))
    parts.append(types.Part.from_text(
        text=clean_claim
        if clean_claim
        else f"Extract the news or social claim shown in this screenshot and verify its accuracy in {language}."
    ))

    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_retry(
            client,
            parts,
            system_prompt
        )
        raw_text = getattr(response, "text", "") or ""
        parsed = parse_json_response(raw_text)
        if parsed is None:
            raise ValueError("Gemini returned invalid JSON.")
        status = normalize_status(parsed.get("status"))
        confidence = clamp_confidence(parsed.get("confidence"), status)
        grounded_sources = get_grounded_sources(response)
        supporting_evidence = parse_evidence_list(
            parsed.get("supportingEvidence"), grounded_sources
        )
        contradicting_evidence = parse_evidence_list(
            parsed.get("contradictingEvidence"), grounded_sources
        )

        extracted_claim = str(parsed.get("extractedClaim") or "").strip()
        ai_analysis = str(parsed.get("aiAnalysis") or "").strip()
        status_subtitle = str(parsed.get("statusSubtitle") or "").strip()
        short_summary = str(parsed.get("shortSummary") or "").strip()

        record = {
            "id": "",
            "claim": extracted_claim or clean_claim or f"Screenshot verification ({image_name or 'uploaded image'})",
            "imageName": image_name or None,
            "status": status,
            "confidence": confidence,
            "statusSubtitle": status_subtitle or "Available evidence was reviewed.",
            "shortSummary": short_summary or status_subtitle or "Verification completed.",
            "aiAnalysis": ai_analysis or raw_text.strip() or "Analysis completed using available evidence.",
            "supportingEvidence": supporting_evidence,
            "contradictingEvidence": contradicting_evidence,
            "sourcesChecked": (
                len(supporting_evidence)
                + len(contradicting_evidence)
                + len(grounded_sources)
            ),
            "language": language,
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "demoMode": False,
        }
        save_verification_record(record)
        return jsonify({"verification": record}), 201
    except Exception as error:
        app.logger.exception("Gemini verification failed")
        error_response, status_code = get_gemini_error_response(error)
        demo_sample = get_demo_sample(clean_claim)
        if demo_sample:
            demo_record = build_demo_record(demo_sample, language, image_name)
            save_verification_record(demo_record)
            return jsonify({"verification": demo_record}), 201
        response, status_code = error_response, status_code
        return jsonify(response), status_code


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT") or 5000),
        debug=True,
    )
