from flask import Flask, jsonify, render_template
import feedparser

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/notes")
def get_notes():
    try:
        feed = feedparser.parse(FEED_URL)
        entries = []
        for entry in feed.entries:
            content = ""
            if 'content' in entry:
                content = entry.content[0].value
            elif 'summary' in entry:
                content = entry.summary
                
            entries.append({
                "id": entry.get("id", ""),
                "title": entry.get("title", "No Title"),
                "published": entry.get("published", ""),
                "content": content,
                "link": entry.get("link", "")
            })
        return jsonify({"success": True, "data": entries})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

if __name__ == "__main__":
    app.run(debug=True, port=5001)
