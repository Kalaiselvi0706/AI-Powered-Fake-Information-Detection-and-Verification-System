
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_db_connection
import json

app = Flask(__name__)
CORS(app)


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
            sources_checked, language, image_name
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        data.get("imageName")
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
            "status": row["result"],
            "confidence": row["confidence"],
            "statusSubtitle": row["status_subtitle"],
            "shortSummary": row["short_summary"],
            "aiAnalysis": row["explanation"],
            "supportingEvidence": json.loads(row["supporting_evidence"] or "[]"),
            "contradictingEvidence": json.loads(row["contradicting_evidence"] or "[]"),
            "sourcesChecked": row["sources_checked"],
            "language": row["language"],
            "imageName": row["image_name"],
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


if __name__ == "__main__":
    app.run(debug=True, port=5000)
